// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/// @title TradeasiVault — invoice advance escrow + settlement
/// @notice Advances are paid from pooled USDC liquidity; the agent (Claude
///         back-office signer) is the only party allowed to move funds.
contract TradeasiVault {
    IERC20 public immutable usdc;
    address public agent;
    address public owner;
    uint256 public feeBps = 200; // 2%
    uint256 public nextId;

    enum Status { Pending, Advanced, Delivered, Settled, Disputed, Resolved }

    struct Invoice {
        address seller;
        address buyer;
        uint256 amount;
        uint256 advance;
        uint256 holdback;
        uint256 collateral;
        uint256 deadline;
        Status status;
    }

    mapping(uint256 => Invoice) public invoices;

    event PoolFunded(address funder, uint256 amount);
    event InvoiceCreated(uint256 id, address seller, uint256 amount);
    event AdvanceReleased(uint256 id, uint256 amount);
    event InvoiceSettled(uint256 id);
    event DisputeRaised(uint256 id);
    event DisputeResolved(uint256 id, bool sellerWins);

    constructor(address _usdc, address _agent) {
        usdc = IERC20(_usdc);
        agent = _agent;
        owner = msg.sender;
    }

    /// @notice Anyone can add USDC liquidity so the vault can pay advances.
    function fundPool(uint256 amount) external {
        usdc.transferFrom(msg.sender, address(this), amount);
        emit PoolFunded(msg.sender, amount);
    }

    function createInvoice(
        address buyer,
        uint256 amount,
        uint256 collateral,
        uint256 deadline
    ) external returns (uint256) {
        uint256 id = nextId++;
        uint256 fee = (amount * feeBps) / 10000;
        uint256 advance = ((amount * 80) / 100) - fee;
        uint256 holdback = amount - (advance + fee);

        usdc.transferFrom(msg.sender, address(this), collateral);

        invoices[id] = Invoice({
            seller: msg.sender,
            buyer: buyer,
            amount: amount,
            advance: advance,
            holdback: holdback,
            collateral: collateral,
            deadline: deadline,
            status: Status.Pending
        });

        emit InvoiceCreated(id, msg.sender, amount);
        return id;
    }

    function releaseAdvance(uint256 id) external {
        require(msg.sender == agent, "Agent only");
        Invoice storage inv = invoices[id];
        require(inv.status == Status.Pending, "Not pending");
        inv.status = Status.Advanced;
        usdc.transfer(inv.seller, inv.advance);
        emit AdvanceReleased(id, inv.advance);
    }

    function confirmDelivery(uint256 id) external {
        Invoice storage inv = invoices[id];
        require(msg.sender == inv.buyer || msg.sender == agent, "Not authorized");
        require(inv.status == Status.Advanced, "Not advanced");
        inv.status = Status.Delivered;
    }

    function settle(uint256 id) external {
        require(msg.sender == agent, "Agent only");
        Invoice storage inv = invoices[id];
        require(inv.status == Status.Delivered, "Not delivered");
        usdc.transferFrom(inv.buyer, address(this), inv.amount);
        usdc.transfer(inv.seller, inv.holdback + inv.collateral);
        inv.status = Status.Settled;
        emit InvoiceSettled(id);
    }

    function raiseDispute(uint256 id) external {
        Invoice storage inv = invoices[id];
        require(msg.sender == inv.buyer || msg.sender == inv.seller, "Not a party");
        require(inv.status == Status.Advanced || inv.status == Status.Delivered, "Not disputable");
        inv.status = Status.Disputed;
        emit DisputeRaised(id);
    }

    function resolveDispute(uint256 id, bool sellerWins) external {
        require(msg.sender == agent, "Agent only");
        Invoice storage inv = invoices[id];
        require(inv.status == Status.Disputed, "Not disputed");
        if (sellerWins) {
            usdc.transfer(inv.seller, inv.collateral + inv.holdback);
        } else {
            usdc.transfer(inv.buyer, inv.collateral);
        }
        inv.status = Status.Resolved;
        emit DisputeResolved(id, sellerWins);
    }

    function markDefault(uint256 id) external {
        require(msg.sender == agent, "Agent only");
        Invoice storage inv = invoices[id];
        require(block.timestamp > inv.deadline, "Deadline not passed");
        require(inv.status == Status.Advanced, "Not advanced");
        usdc.transfer(inv.buyer, inv.collateral);
        inv.status = Status.Resolved;
    }

    function withdrawFees(address to, uint256 amount) external {
        require(msg.sender == owner, "Owner only");
        usdc.transfer(to, amount);
    }
}
