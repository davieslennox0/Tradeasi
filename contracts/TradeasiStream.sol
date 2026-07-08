// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/// @title TradeasiStream — programmable supplier payment contracts
contract TradeasiStream {
    IERC20 public immutable usdc;
    address public agent;
    uint256 public feeBps = 30; // 0.3%
    uint256 public nextId;

    enum Status { Active, Paused, Terminated }

    struct Contract {
        address payer;
        address payee;
        uint256 pricePerUnit;
        uint256 maxUnitsPerCycle;
        uint256 cycleSeconds;
        uint256 cycleStart;
        uint256 unitsThisCycle;
        Status status;
        string description;
    }

    mapping(uint256 => Contract) public contracts;

    event ContractDeployed(uint256 id, address payer, address payee, string description);
    event PaymentExecuted(uint256 id, uint256 units, uint256 net);
    event ContractPaused(uint256 id);
    event ContractResumed(uint256 id);
    event ContractTerminated(uint256 id);

    constructor(address _usdc, address _agent) {
        usdc = IERC20(_usdc);
        agent = _agent;
    }

    function deploy(
        address payee,
        uint256 pricePerUnit,
        uint256 maxUnitsPerCycle,
        uint256 cycleSeconds,
        string calldata description
    ) external returns (uint256) {
        uint256 id = nextId++;
        contracts[id] = Contract({
            payer: msg.sender,
            payee: payee,
            pricePerUnit: pricePerUnit,
            maxUnitsPerCycle: maxUnitsPerCycle,
            cycleSeconds: cycleSeconds,
            cycleStart: block.timestamp,
            unitsThisCycle: 0,
            status: Status.Active,
            description: description
        });
        emit ContractDeployed(id, msg.sender, payee, description);
        return id;
    }

    function execute(uint256 id, uint256 units) external {
        require(msg.sender == agent, "Agent only");
        Contract storage c = contracts[id];
        require(c.status == Status.Active, "Not active");

        if (block.timestamp >= c.cycleStart + c.cycleSeconds) {
            c.unitsThisCycle = 0;
            c.cycleStart = block.timestamp;
        }

        require(c.unitsThisCycle + units <= c.maxUnitsPerCycle, "Cycle limit exceeded");

        uint256 gross = c.pricePerUnit * units;
        uint256 fee = (gross * feeBps) / 10000;
        uint256 net = gross - fee;

        c.unitsThisCycle += units;
        usdc.transferFrom(c.payer, c.payee, net);
        usdc.transferFrom(c.payer, address(this), fee);
        emit PaymentExecuted(id, units, net);
    }

    function pause(uint256 id) external {
        Contract storage c = contracts[id];
        require(msg.sender == c.payer || msg.sender == agent, "Not authorized");
        require(c.status == Status.Active, "Not active");
        c.status = Status.Paused;
        emit ContractPaused(id);
    }

    function resume(uint256 id) external {
        Contract storage c = contracts[id];
        require(msg.sender == c.payer || msg.sender == agent, "Not authorized");
        require(c.status == Status.Paused, "Not paused");
        c.status = Status.Active;
        emit ContractResumed(id);
    }

    function terminate(uint256 id) external {
        Contract storage c = contracts[id];
        require(msg.sender == c.payer || msg.sender == agent, "Not authorized");
        c.status = Status.Terminated;
        emit ContractTerminated(id);
    }
}
