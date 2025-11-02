// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import "./ERC4626Fees.sol";
import "./DaoSemaphoreRegistry.sol";
import "@semaphore-protocol/contracts/interfaces/ISemaphoreVerifier.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/// @title DaoVault
/// @notice ERC4626 vault specialized for DAO distributions with anonymous ZK claims
contract DaoVault is ERC4626Fees {
    using SafeERC20 for IERC20;

    /// @notice Vault owner (inherited from fee logic)
    address payable public vaultOwner;
    
    /// @notice Entry fee in basis points
    uint256 public entryFeeBasisPoints;
    
    /// @notice ENS domain name this vault is associated with
    string public ensName;
    
    /// @notice Reference to the Semaphore registry
    DaoSemaphoreRegistry public immutable registry;
    
    /// @notice Reference to the Semaphore verifier
    ISemaphoreVerifier public immutable verifier;
    
    /// @notice Distribution amount per member (calculated when distribute() is called)
    uint256 public distributionPerMember;
    
    /// @notice Flag indicating if distribution has been triggered
    bool public distributionTriggered;
    
    /// @notice Mapping to track claimed nullifier hashes (prevents double-claiming)
    mapping(uint256 => bool) public claimedNullifiers;
    
    /// @notice Semaphore group ID for this DAO
    uint256 public immutable groupId;

    /// @notice Event emitted when distribution is triggered
    /// @param daoVault Address of this vault
    /// @param sharePerMember Amount each member can claim
    /// @param memberCount Total number of members
    event DistributionAvailable(
        address indexed daoVault,
        uint256 sharePerMember,
        uint256 memberCount
    );

    /// @notice Event emitted when funds are claimed
    /// @param nullifier Nullifier hash used (prevents double-claiming)
    /// @param recipient Address that received the funds
    /// @param amount Amount claimed
    event FundsClaimed(
        uint256 indexed nullifier,
        address indexed recipient,
        uint256 amount
    );

    /// @notice Constructor
    /// @param _ensName ENS domain name
    /// @param _asset Underlying ERC20 asset token
    /// @param _entryFeeBps Entry fee in basis points
    /// @param _registry DaoSemaphoreRegistry contract address
    /// @param _verifier Semaphore verifier contract address
    /// @param _owner Vault owner (the investor who creates the vault)
    constructor(
        string memory _ensName,
        IERC20 _asset,
        uint256 _entryFeeBps,
        DaoSemaphoreRegistry _registry,
        address _verifier,
        address _owner
    ) ERC4626(_asset) ERC20("DAO Vault Share", "dvSHR") {
        require(bytes(_ensName).length > 0, "DaoVault: empty ENS name");
        require(address(_registry) != address(0), "DaoVault: invalid registry");
        require(_verifier != address(0), "DaoVault: invalid verifier");

        ensName = _ensName;
        registry = _registry;
        verifier = ISemaphoreVerifier(_verifier);
        
        // Get or create group ID for this ENS name
        uint256 _groupId = registry.getGroupId(_ensName);
        if (_groupId == 0) {
            // Group doesn't exist yet, it will be created when first member registers
            // We'll store 0 for now and check during distribution
            groupId = 0;
        } else {
            groupId = _groupId;
        }

        require(_owner != address(0), "DaoVault: invalid owner");
        vaultOwner = payable(_owner);
        entryFeeBasisPoints = _entryFeeBps;
        
        // Set ERC20 metadata
        // Note: ERC4626 constructor sets name/symbol via ERC20 constructor
        // We override in the constructor call above
    }

    /// @notice Triggers distribution of funds to registered members
    /// @dev Only vault owner can call this. Calculates equal share per member.
    function distribute() external {
        require(msg.sender == vaultOwner, "DaoVault: only owner");
        require(!distributionTriggered, "DaoVault: already distributed");
        
        uint256 memberCount = registry.getMemberCount(ensName);
        require(memberCount > 0, "DaoVault: no members registered");

        uint256 totalAssets_ = totalAssets();
        require(totalAssets_ > 0, "DaoVault: no assets to distribute");

        // Calculate equal share per member
        distributionPerMember = totalAssets_ / memberCount;
        require(distributionPerMember > 0, "DaoVault: share too small");

        distributionTriggered = true;

        emit DistributionAvailable(address(this), distributionPerMember, memberCount);
    }

    /// @notice Claims funds using a Semaphore ZK proof
    /// @param merkleTreeDepth Depth of the Merkle tree
    /// @param merkleTreeRoot Root of the Merkle tree
    /// @param nullifier Nullifier hash (prevents double-claiming)
    /// @param message Message (signal) - typically recipient address hash
    /// @param scope Scope parameter for the proof
    /// @param points ZK proof points (8 uint256 values)
    /// @param recipient Address to receive the funds
    function claimWithProof(
        uint256 merkleTreeDepth,
        uint256 merkleTreeRoot,
        uint256 nullifier,
        uint256 message,
        uint256 scope,
        uint256[8] calldata points,
        address recipient
    ) external {
        require(distributionTriggered, "DaoVault: distribution not triggered");
        require(distributionPerMember > 0, "DaoVault: no funds to claim");
        require(!claimedNullifiers[nullifier], "DaoVault: already claimed");
        require(recipient != address(0), "DaoVault: invalid recipient");

        // Get current group ID (may have been created after vault deployment)
        uint256 currentGroupId = registry.getGroupId(ensName);
        require(currentGroupId != 0, "DaoVault: group does not exist");

        // Verify the Semaphore proof
        bool verified = verifier.verifyProof(
            [points[0], points[1]],
            [[points[2], points[3]], [points[4], points[5]]],
            [points[6], points[7]],
            [merkleTreeRoot, nullifier, _hashMessage(message), _hashMessage(scope)],
            merkleTreeDepth
        );

        require(verified, "DaoVault: invalid proof");

        // Verify the Merkle root matches the current group root
        uint256 currentRoot = registry.getMerkleRoot(ensName);
        require(merkleTreeRoot == currentRoot, "DaoVault: invalid merkle root");

        // Mark nullifier as used
        claimedNullifiers[nullifier] = true;

        // Transfer funds to recipient
        IERC20(asset()).safeTransfer(recipient, distributionPerMember);

        emit FundsClaimed(nullifier, recipient, distributionPerMember);
    }

    /// @notice Hash a message compatible with Semaphore's SNARK scalar modulus
    /// @param message Message to hash
    /// @return Hash value
    function _hashMessage(uint256 message) private pure returns (uint256) {
        return uint256(keccak256(abi.encodePacked(message))) >> 8;
    }

    /// @notice Override deposit to prevent deposits after distribution
    function deposit(uint256 assets, address receiver) public virtual override returns (uint256) {
        require(!distributionTriggered, "DaoVault: distribution already triggered");
        return super.deposit(assets, receiver);
    }

    /// @notice Override mint to prevent mints after distribution
    function mint(uint256 shares, address receiver) public virtual override returns (uint256) {
        require(!distributionTriggered, "DaoVault: distribution already triggered");
        return super.mint(shares, receiver);
    }

    /// @notice Standard ERC4626 deposit override
    function _entryFeeBasisPoints() internal view override returns (uint256) {
        return entryFeeBasisPoints;
    }

    /// @notice Standard ERC4626 entry fee recipient override
    function _entryFeeRecipient() internal view override returns (address) {
        return vaultOwner;
    }

    /// @notice Hooks (empty for now, can be extended)
    function afterDeposit(uint256 assets, uint256 shares) internal virtual {}
    function beforeWithdraw(uint256 assets, uint256 shares) internal virtual {}
}
