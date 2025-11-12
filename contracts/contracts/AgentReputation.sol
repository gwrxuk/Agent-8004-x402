// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/access/Ownable.sol";

interface IAgentIdentity {
    function ownerOf(uint256) external view returns (address);
}

contract AgentReputation is Ownable {
    IAgentIdentity public identity;
    mapping(uint256 => uint8) public score;

    event ReputationSet(uint256 indexed agentId, uint8 score, string reasonURI);

    constructor(address identity_) Ownable(msg.sender) {
        identity = IAgentIdentity(identity_);
    }

    function setScore(uint256 agentId, uint8 newScore, string calldata reasonURI) external onlyOwner {
        require(newScore <= 100, "max 100");
        score[agentId] = newScore;
        emit ReputationSet(agentId, newScore, reasonURI);
    }
}
