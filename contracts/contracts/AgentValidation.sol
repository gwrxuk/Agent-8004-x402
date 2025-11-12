// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract AgentValidation is Ownable {
    using ECDSA for bytes32;

    mapping(bytes32 => mapping(address => bool)) public issuerAllowed;
    mapping(bytes32 => bool) public recorded;

    event IssuerToggled(bytes32 indexed schemaId, address indexed issuer, bool enabled);
    event AttestationRecorded(bytes32 indexed attestationHash, bytes32 schemaId, uint256 agentId, string uri);

    function toggleIssuer(bytes32 schemaId, address issuer, bool enabled) external onlyOwner {
        issuerAllowed[schemaId][issuer] = enabled;
        emit IssuerToggled(schemaId, issuer, enabled);
    }

    function record(bytes32 schemaId, uint256 agentId, string calldata uri, bytes calldata signature, address issuer) external {
        require(issuerAllowed[schemaId][issuer], "issuer not allowed");
        bytes32 hash_ = keccak256(abi.encode(schemaId, agentId, keccak256(bytes(uri))));
        address signer = hash_.toEthSignedMessageHash().recover(signature);
        require(signer == issuer, "bad sig");
        recorded[hash_] = true;
        emit AttestationRecorded(hash_, schemaId, agentId, uri);
    }
}
