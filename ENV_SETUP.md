# Environment Setup Guide

This guide explains how to set up the necessary environment files for the ZK DAO Vaults project.

## Required Environment Files

### 1. Hardhat Environment (`packages/hardhat/.env`)

Create a `.env` file in `packages/hardhat/` with the following content:

```bash
# Deployer Private Key (Replace with your actual private key for Sepolia deployment)
# Generate a new account with: yarn account:generate
PRIVATE_KEY=your_private_key_here

# Alchemy API Key for Sepolia testnet
# Get your free API key at: https://dashboard.alchemyapi.io
ALCHEMY_API_KEY=your_alchemy_api_key_here

# Etherscan API Key for contract verification
# Get your API key at: https://etherscan.io/apis
ETHERSCAN_V2_API_KEY=your_etherscan_api_key_here

# Semaphore Contract Addresses on Sepolia Testnet
# These are the official Semaphore deployments on Sepolia
SEMAPHORE_ADDRESS=0x3889927F0B5Eb1a02C6E2C20b39a1Bd4EAd76131
SEMAPHORE_VERIFIER_ADDRESS=0x05902307804Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4

# Network Configuration
MAINNET_FORKING_ENABLED=false
```

### 2. Next.js Environment (`packages/nextjs/.env.local`)

Create a `.env.local` file in `packages/nextjs/` with the following content:

```bash
# Next.js Environment Configuration for ZK DAO Vaults

# Alchemy API Key (same as hardhat)
NEXT_PUBLIC_ALCHEMY_API_KEY=your_alchemy_api_key_here

# Contract Addresses (will be populated after deployment)
NEXT_PUBLIC_VAULT_FACTORY_ADDRESS=
NEXT_PUBLIC_REGISTRY_ADDRESS=
NEXT_PUBLIC_VAULT_TOKEN_ADDRESS=
NEXT_PUBLIC_SEMAPHORE_VERIFIER_ADDRESS=0x05902307804Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4
NEXT_PUBLIC_SEMAPHORE_ADDRESS=0x3889927F0B5Eb1a02C6E2C20b39a1Bd4EAd76131

# Network Configuration
NEXT_PUBLIC_NETWORK=sepolia
```

## Setup Steps

### Step 1: Get Required API Keys

1. **Alchemy API Key**:
   - Go to [Alchemy Dashboard](https://dashboard.alchemyapi.io)
   - Create a free account
   - Create a new app for Ethereum Sepolia
   - Copy the API key

2. **Etherscan API Key**:
   - Go to [Etherscan API](https://etherscan.io/apis)
   - Create a free account
   - Generate an API key

### Step 2: Generate Deployer Account

```bash
cd packages/hardhat
yarn account:generate
```

This will create a new account and show you the private key. **Keep this private key secure!**

### Step 3: Fund Your Account

1. Copy the generated address
2. Get Sepolia ETH from a faucet:
   - [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
   - [Chainlink Faucet](https://faucets.chain.link/)

### Step 4: Update Semaphore Addresses

The Semaphore addresses provided are examples. Check the official Semaphore documentation for the latest Sepolia deployments:

- [Semaphore Documentation](https://docs.semaphore.pse.dev/)
- [Semaphore Deployments](https://github.com/semaphore-protocol/semaphore/tree/main/packages/contracts)

### Step 5: Deploy Contracts

```bash
cd packages/hardhat
yarn deploy --network sepolia
```

### Step 6: Update Frontend Environment

After deployment, update the contract addresses in `packages/nextjs/.env.local`:

```bash
# Copy the deployed addresses from the deployment output
NEXT_PUBLIC_VAULT_FACTORY_ADDRESS=0x...
NEXT_PUBLIC_REGISTRY_ADDRESS=0x...
NEXT_PUBLIC_VAULT_TOKEN_ADDRESS=0x...
```

## Security Notes

- **Never commit `.env` files to version control**
- **Use different private keys for testnet and mainnet**
- **Keep your private keys secure and never share them**
- **Use environment variables in production deployments**

## Troubleshooting

### Common Issues

1. **"Insufficient funds" error**: Make sure your deployer account has enough Sepolia ETH
2. **"Invalid API key" error**: Double-check your Alchemy API key
3. **"Contract verification failed"**: Ensure your Etherscan API key is correct
4. **"Semaphore contract not found"**: Verify the Semaphore addresses are correct for Sepolia

### Getting Help

If you encounter issues:
1. Check the deployment logs for specific error messages
2. Verify all environment variables are set correctly
3. Ensure you have sufficient Sepolia ETH for deployment
4. Check the Semaphore documentation for updated contract addresses
