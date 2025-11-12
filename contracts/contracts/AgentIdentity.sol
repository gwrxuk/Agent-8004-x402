// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract AgentIdentity is ERC721URIStorage, Ownable {
    uint256 public nextId = 1;
    mapping(uint256 => address) public controllerOf;

    event AgentRegistered(uint256 indexed agentId, address indexed controller, string metadataURI);
    event ControllerUpdated(uint256 indexed agentId, address indexed controller);

    constructor() ERC721("ERC8004 Agent Identity", "AID") Ownable(msg.sender) {}

    function register(address controller, string calldata metadataURI) external returns (uint256 id) {
        id = nextId++;
        _safeMint(msg.sender, id);
        _setTokenURI(id, metadataURI);
        controllerOf[id] = controller;
        emit AgentRegistered(id, controller, metadataURI);
    }

    function updateController(uint256 agentId, address controller) external {
        require(ownerOf(agentId) == msg.sender, "not agent owner");
        controllerOf[agentId] = controller;
        emit ControllerUpdated(agentId, controller);
    }
}
