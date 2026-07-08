// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title TradeasiCredit — on-chain credit passport per business
contract TradeasiCredit {
    address public agent;

    struct Profile {
        uint256 score;           // 300–850
        uint256 settled;
        uint256 defaulted;
        uint256 totalVolume;
        bool blacklisted;
    }

    mapping(address => Profile) public profiles;

    event ScoreUpdated(address business, uint256 score);
    event Blacklisted(address business);

    constructor(address _agent) { agent = _agent; }

    function update(address business, bool success, uint256 volume) external {
        require(msg.sender == agent, "Agent only");
        Profile storage p = profiles[business];
        if (p.score == 0) p.score = 500;

        if (success) {
            p.settled++;
            p.totalVolume += volume;
            p.score = p.score >= 840 ? 850 : p.score + 10;
        } else {
            p.defaulted++;
            p.score = p.score <= 350 ? 300 : p.score - 50;
            if (p.defaulted >= 3) {
                p.blacklisted = true;
                emit Blacklisted(business);
            }
        }
        emit ScoreUpdated(business, p.score);
    }

    function advanceRate(address business) external view returns (uint256) {
        if (profiles[business].blacklisted) return 0;
        uint256 s = profiles[business].score;
        if (s == 0) s = 500; // unseen businesses start at 500
        if (s >= 800) return 90;
        if (s >= 700) return 85;
        if (s >= 500) return 80;
        if (s >= 400) return 70;
        return 60;
    }
}
