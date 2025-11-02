// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import "@semaphore-protocol/contracts/interfaces/ISemaphore.sol";
import "@semaphore-protocol/contracts/interfaces/ISemaphoreGroups.sol";

/// @title DaoSemaphoreRegistry
/// @notice Registry contract for managing Semaphore groups per ENS domain
contract DaoSemaphoreRegistry {
    /// @notice Reference to Semaphore contract
    ISemaphore public immutable semaphore;
    
    /// @notice Reference to SemaphoreGroups interface (for size/getters)
    ISemaphoreGroups public immutable semaphoreGroups;
    
    /// @notice Maps ENS domain name to Semaphore group ID
    mapping(string => uint256) public daoGroupIds;
    
    /// @notice Maps Semaphore group ID to ENS domain name (reverse lookup)
    mapping(uint256 => string) public groupIdToEns;
    
    /// @notice Default Merkle tree depth for groups
    uint256 public constant DEFAULT_DEPTH = 20;
    
    /// @notice Default Merkle tree duration (1 hour)
    uint256 public constant DEFAULT_MERKLE_TREE_DURATION = 1 hours;

    /// @notice Event emitted when a new member is registered
    /// @param ensName ENS domain name
    /// @param identityCommitment Identity commitment hash
    /// @param groupId Semaphore group ID
    event MemberRegistered(
        string indexed ensName,
        uint256 indexed identityCommitment,
        uint256 indexed groupId
    );

    /// @notice Event emitted when a new group is created for an ENS domain
    /// @param ensName ENS domain name
    /// @param groupId Semaphore group ID
    event GroupCreated(string indexed ensName, uint256 indexed groupId);

    /// @notice Constructor
    /// @param _semaphore Address of the Semaphore contract
    constructor(ISemaphore _semaphore) {
        require(address(_semaphore) != address(0), "DaoSemaphoreRegistry: invalid semaphore");
        semaphore = _semaphore;
        semaphoreGroups = ISemaphoreGroups(address(_semaphore));
    }

    /// @notice Registers a new member to a DAO group identified by ENS name
    /// @param ensName ENS domain name (e.g., "blocsoc.eth")
    /// @param identityCommitment Semaphore identity commitment
    function registerMember(
        string memory ensName,
        uint256 identityCommitment
    ) external {
        require(bytes(ensName).length > 0, "DaoSemaphoreRegistry: empty ENS name");
        require(identityCommitment != 0, "DaoSemaphoreRegistry: invalid commitment");

        uint256 groupId = daoGroupIds[ensName];

        // Create group if it doesn't exist
        if (groupId == 0) {
            // Create new group with this contract as admin
            groupId = semaphore.createGroup(address(this), DEFAULT_MERKLE_TREE_DURATION);
            daoGroupIds[ensName] = groupId;
            groupIdToEns[groupId] = ensName;

            emit GroupCreated(ensName, groupId);
        }

        // Check if member already exists
        require(
            !semaphoreGroups.hasMember(groupId, identityCommitment),
            "DaoSemaphoreRegistry: member already registered"
        );
        
        // Add member to group via Semaphore
        semaphore.addMember(groupId, identityCommitment);

        emit MemberRegistered(ensName, identityCommitment, groupId);
    }

    /// @notice Gets the member count for a DAO identified by ENS name
    /// @param ensName ENS domain name
    /// @return count Number of registered members
    function getMemberCount(string memory ensName) external view returns (uint256 count) {
        uint256 groupId = daoGroupIds[ensName];
        if (groupId == 0) {
            return 0;
        }
        return semaphoreGroups.getMerkleTreeSize(groupId);
    }

    /// @notice Checks if an identity commitment is a member of a DAO group
    /// @param ensName ENS domain name
    /// @param identityCommitment Identity commitment to check
    /// @return memberExists True if the commitment is registered in the group
    function isMember(
        string memory ensName,
        uint256 identityCommitment
    ) external view returns (bool memberExists) {
        uint256 groupId = daoGroupIds[ensName];
        if (groupId == 0) {
            return false;
        }
        return semaphoreGroups.hasMember(groupId, identityCommitment);
    }

    /// @notice Gets the Semaphore group ID for an ENS domain
    /// @param ensName ENS domain name
    /// @return groupId Semaphore group ID, or 0 if group doesn't exist
    function getGroupId(string memory ensName) external view returns (uint256 groupId) {
        return daoGroupIds[ensName];
    }

    /// @notice Gets the Merkle tree root for a DAO group
    /// @param ensName ENS domain name
    /// @return root Merkle tree root hash, or 0 if group doesn't exist
    function getMerkleRoot(string memory ensName) external view returns (uint256 root) {
        uint256 groupId = daoGroupIds[ensName];
        if (groupId == 0) {
            return 0;
        }
        return semaphoreGroups.getMerkleTreeRoot(groupId);
    }
}
