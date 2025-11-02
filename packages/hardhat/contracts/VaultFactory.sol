// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import "./DaoVault.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/// @title VaultFactory
/// @notice Factory contract for deploying ERC4626 vaults linked to ENS domains
contract VaultFactory {
    /// @notice Maps ENS domain name to vault address
    mapping(string => address) public ensToVault;
    
    /// @notice Maps vault address to ENS domain name
    mapping(address => string) public vaultToEns;
    
    /// @notice Array of all deployed vaults
    address[] public allVaults;
    
    /// @notice Minimum entry fee in basis points (default: 0 = 0%)
    uint256 public constant MIN_ENTRY_FEE_BPS = 0;
    
    /// @notice Maximum entry fee in basis points (default: 1000 = 10%)
    uint256 public constant MAX_ENTRY_FEE_BPS = 1000;
    
    /// @notice Address of the Semaphore registry contract
    address public immutable semaphoreRegistry;
    
    /// @notice Address of the Semaphore verifier contract
    address public immutable semaphoreVerifier;
    
    /// @notice Default Semaphore group depth
    uint256 public constant DEFAULT_GROUP_DEPTH = 20;

    /// @notice Event emitted when a new vault is created
    /// @param ensName ENS domain name
    /// @param vault Address of the deployed vault
    /// @param creator Address that created the vault
    /// @param asset Address of the underlying asset token
    event VaultCreated(
        string indexed ensName,
        address indexed vault,
        address indexed creator,
        address asset
    );

    /// @notice Constructor
    /// @param _semaphoreRegistry Address of the DaoSemaphoreRegistry contract
    /// @param _semaphoreVerifier Address of the Semaphore verifier contract
    constructor(address _semaphoreRegistry, address _semaphoreVerifier) {
        require(_semaphoreRegistry != address(0), "VaultFactory: invalid registry");
        require(_semaphoreVerifier != address(0), "VaultFactory: invalid verifier");
        semaphoreRegistry = _semaphoreRegistry;
        semaphoreVerifier = _semaphoreVerifier;
    }

    /// @notice Creates a new DAO vault for an ENS domain
    /// @param ensName ENS domain name (e.g., "blocsoc.eth")
    /// @param asset Address of the underlying ERC20 asset token
    /// @param entryFeeBps Entry fee in basis points (100 = 1%)
    /// @return vault Address of the newly deployed vault
    function createVault(
        string memory ensName,
        IERC20 asset,
        uint256 entryFeeBps
    ) external returns (address vault) {
        require(bytes(ensName).length > 0, "VaultFactory: empty ENS name");
        require(address(asset) != address(0), "VaultFactory: invalid asset");
        require(ensToVault[ensName] == address(0), "VaultFactory: vault already exists");
        require(
            entryFeeBps >= MIN_ENTRY_FEE_BPS && entryFeeBps <= MAX_ENTRY_FEE_BPS,
            "VaultFactory: invalid entry fee"
        );

        // Deploy new DaoVault with investor as owner
        vault = address(
            new DaoVault(
                ensName,
                asset,
                entryFeeBps,
                DaoSemaphoreRegistry(semaphoreRegistry),
                semaphoreVerifier,
                msg.sender // Investor is the vault owner
            )
        );

        // Update mappings
        ensToVault[ensName] = vault;
        vaultToEns[vault] = ensName;
        allVaults.push(vault);

        emit VaultCreated(ensName, vault, msg.sender, address(asset));
    }

    /// @notice Returns the number of vaults created
    /// @return count Number of vaults
    function vaultCount() external view returns (uint256 count) {
        return allVaults.length;
    }

    /// @notice Returns vault address for a given ENS name
    /// @param ensName ENS domain name
    /// @return vault Address of the vault, or address(0) if not found
    function getVault(string memory ensName) external view returns (address vault) {
        return ensToVault[ensName];
    }

    /// @notice Checks if a vault exists for a given ENS name
    /// @param ensName ENS domain name
    /// @return exists True if vault exists
    function vaultExists(string memory ensName) external view returns (bool exists) {
        return ensToVault[ensName] != address(0);
    }
}
