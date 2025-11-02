# 🚀 ZK DAO Vaults - Deployment Guide

## Quick Deployment to Sepolia

### 1. Setup Environment

```bash
# Generate deployer account
cd packages/hardhat
yarn account:generate

# Create .env file with:
PRIVATE_KEY=your_generated_private_key
ALCHEMY_API_KEY=your_alchemy_key
ETHERSCAN_V2_API_KEY=your_etherscan_key
SEMAPHORE_ADDRESS=0x3889927F0B5Eb1a02C6E2C20b39a1Bd4EAd76131
SEMAPHORE_VERIFIER_ADDRESS=0x05902307804Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4
```

### 2. Fund Account

Get Sepolia ETH from [sepoliafaucet.com](https://sepoliafaucet.com)

### 3. Deploy Contracts

```bash
cd packages/hardhat
yarn deploy --network sepolia
```

### 4. Configure Frontend

Create `packages/nextjs/.env.local`:
```bash
NEXT_PUBLIC_ALCHEMY_API_KEY=your_alchemy_key
NEXT_PUBLIC_VAULT_FACTORY_ADDRESS=deployed_factory_address
NEXT_PUBLIC_REGISTRY_ADDRESS=deployed_registry_address  
NEXT_PUBLIC_VAULT_TOKEN_ADDRESS=deployed_token_address
NEXT_PUBLIC_SEMAPHORE_VERIFIER_ADDRESS=0x05902307804Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4
NEXT_PUBLIC_SEMAPHORE_ADDRESS=0x3889927F0B5Eb1a02C6E2C20b39a1Bd4EAd76131
NEXT_PUBLIC_NETWORK=sepolia
```

### 5. Start Frontend

```bash
cd packages/nextjs
yarn dev
```

## Test Flow

1. **Invest**: Create vault at `/invest`
2. **Join**: Register member at `/dao` 
3. **Admin**: Trigger distribution at `/admin`
4. **Claim**: Anonymous claim at `/claim`

See [ENV_SETUP.md](./ENV_SETUP.md) for detailed instructions.
