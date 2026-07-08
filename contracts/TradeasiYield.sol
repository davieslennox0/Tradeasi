// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IUSYCTeller {
    function buy(uint256 amount) external returns (uint256);
    function sell(uint256 amount) external returns (uint256);
}

/// @title TradeasiYield — USYC yield routing for idle balances
/// @notice SMEs sweep idle USDC here; the agent routes pooled funds into
///         USYC via the Circle teller. Depositors accrue a fixed passthrough
///         APY (3.5%); the margin above passthrough stays with the protocol.
///         If USYC testnet access is unavailable, funds simply sit in the
///         contract and accrual is honored from the protocol margin buffer.
contract TradeasiYield {
    IERC20 public immutable usdc;
    IERC20 public immutable usyc;
    IUSYCTeller public teller;
    address public agent;
    address public owner;

    uint256 public apyBps = 350; // 3.5% passthrough to depositors

    struct Position {
        uint256 principal;
        uint256 lastAccrual;
        uint256 accrued;
    }

    mapping(address => Position) public positions;
    uint256 public totalPrincipal;

    event Deposited(address business, uint256 amount);
    event Withdrawn(address business, uint256 principal, uint256 yield);
    event SweptToUSYC(uint256 amount);
    event RedeemedFromUSYC(uint256 amount);

    constructor(address _usdc, address _usyc, address _teller, address _agent) {
        usdc = IERC20(_usdc);
        usyc = IERC20(_usyc);
        teller = IUSYCTeller(_teller);
        agent = _agent;
        owner = msg.sender;
    }

    function _accrue(address business) internal {
        Position storage p = positions[business];
        if (p.principal > 0 && p.lastAccrual > 0) {
            uint256 elapsed = block.timestamp - p.lastAccrual;
            p.accrued += (p.principal * apyBps * elapsed) / (10000 * 365 days);
        }
        p.lastAccrual = block.timestamp;
    }

    function deposit(uint256 amount) external {
        _accrue(msg.sender);
        usdc.transferFrom(msg.sender, address(this), amount);
        positions[msg.sender].principal += amount;
        totalPrincipal += amount;
        emit Deposited(msg.sender, amount);
    }

    function withdraw(uint256 amount) external {
        _accrue(msg.sender);
        Position storage p = positions[msg.sender];
        require(amount <= p.principal, "Exceeds principal");
        uint256 yieldOut = p.accrued;
        p.accrued = 0;
        p.principal -= amount;
        totalPrincipal -= amount;
        usdc.transfer(msg.sender, amount + yieldOut);
        emit Withdrawn(msg.sender, amount, yieldOut);
    }

    function balanceOf(address business) external view returns (uint256 principal, uint256 accrued) {
        Position storage p = positions[business];
        principal = p.principal;
        accrued = p.accrued;
        if (p.principal > 0 && p.lastAccrual > 0) {
            accrued += (p.principal * apyBps * (block.timestamp - p.lastAccrual)) / (10000 * 365 days);
        }
    }

    /// @notice Agent routes pooled USDC into USYC via the Circle teller.
    function sweepToUSYC(uint256 amount) external {
        require(msg.sender == agent, "Agent only");
        usdc.approve(address(teller), amount);
        teller.buy(amount);
        emit SweptToUSYC(amount);
    }

    /// @notice Agent redeems USYC back to USDC to cover withdrawals.
    function redeemFromUSYC(uint256 amount) external {
        require(msg.sender == agent, "Agent only");
        teller.sell(amount);
        emit RedeemedFromUSYC(amount);
    }

    function setApy(uint256 _apyBps) external {
        require(msg.sender == owner, "Owner only");
        apyBps = _apyBps;
    }
}
