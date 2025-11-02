// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title VaultToken
/// @notice A simple ERC20 token for use with DAO vaults
/// @dev Includes minting functionality for the owner
contract VaultToken is ERC20, Ownable {
    uint8 private _decimals;
    
    /// @notice Constructor to create the token
    /// @param name Token name (e.g., "Vault Token")
    /// @param symbol Token symbol (e.g., "VTK")
    /// @param decimals_ Number of decimals (typically 18)
    /// @param initialSupply Initial supply to mint to deployer
    /// @param owner_ Address that will own the contract (can mint more tokens)
    constructor(
        string memory name,
        string memory symbol,
        uint8 decimals_,
        uint256 initialSupply,
        address owner_
    ) ERC20(name, symbol) Ownable(owner_) {
        _decimals = decimals_;
        
        // Mint initial supply to the specified owner
        if (initialSupply > 0) {
            _mint(owner_, initialSupply * (10 ** decimals_));
        }
    }
    
    /// @notice Returns the number of decimals
    function decimals() public view virtual override returns (uint8) {
        return _decimals;
    }
    
    /// @notice Mint new tokens (only owner can call this)
    /// @param to Address to mint tokens to
    /// @param amount Amount of tokens to mint (in wei, not human-readable)
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
    
    /// @notice Mint tokens with human-readable amount
    /// @param to Address to mint tokens to  
    /// @param amount Amount in human-readable format (e.g., 1000 for 1000 tokens)
    function mintTokens(address to, uint256 amount) external onlyOwner {
        _mint(to, amount * (10 ** _decimals));
    }
    
    /// @notice Burn tokens from caller's balance
    /// @param amount Amount to burn (in wei)
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
    
    /// @notice Get human-readable balance
    /// @param account Address to check balance for
    /// @return Human-readable token balance
    function balanceOfTokens(address account) external view returns (uint256) {
        return balanceOf(account) / (10 ** _decimals);
    }
}
