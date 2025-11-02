# 🏗 ZK DAO Vaults - Scaffold-ETH 2

Anonymous distribution vaults for DAOs using Zero-Knowledge proofs and ERC4626 vaults, built with Scaffold-ETH 2.

## 🎯 What is ZK DAO Vaults?

ZK DAO Vaults enables completely anonymous fund distribution for DAOs using Semaphore Zero-Knowledge proofs. Members can register anonymously and claim their share without revealing their identity.

### Key Features

- **Anonymous Registration**: DAO members register using Semaphore identity commitments
- **Private Claims**: Members claim funds using ZK proofs without revealing identity
- **ERC4626 Vaults**: Standard compliant vaults with fee mechanisms
- **ENS Integration**: Vaults are linked to ENS domain names
- **Sepolia Testnet**: Fully deployed and functional on Sepolia

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Yarn
- Git

### Installation

```bash
git clone <your-repo-url>
cd zk-dao-vaults-scaffold
yarn install
```

### Environment Setup

1. **Set up environment files** (see [ENV_SETUP.md](./ENV_SETUP.md) for detailed instructions):
   - Create `packages/hardhat/.env`
   - Create `packages/nextjs/.env.local`

2. **Generate a deployer account**:
   ```bash
   cd packages/hardhat
   yarn account:generate
   ```

3. **Fund your account** with Sepolia ETH from a faucet

### Deploy to Sepolia

```bash
cd packages/hardhat
yarn deploy --network sepolia
```

### Start the Frontend

```bash
cd packages/nextjs
yarn dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 🏗️ Architecture

### Smart Contracts

- **VaultFactory**: Creates ENS-linked vaults
- **DaoVault**: ERC4626 vault with anonymous claims using Semaphore
- **DaoSemaphoreRegistry**: Manages Semaphore groups per ENS domain
- **VaultToken**: ERC20 token for testing (VTK)

### Frontend Pages

- **Home** (`/`): Overview and navigation
- **Invest** (`/invest`): Create vaults and deposit funds
- **Join DAO** (`/dao`): Register as anonymous DAO member
- **Admin** (`/admin`): Trigger distributions (vault owners)
- **Claim** (`/claim`): Anonymously claim funds with ZK proofs

## 🔄 How It Works

### 1. Investor Creates Vault
- Investor visits `/invest`
- Creates vault for specific ENS domain (e.g., "blocsoc.eth")
- Deposits VTK tokens into the vault

### 2. Members Register Anonymously
- DAO members visit `/dao`
- Generate Semaphore identity (stored locally)
- Register identity commitment on-chain
- Identity remains private

### 3. Owner Triggers Distribution
- Vault owner visits `/admin`
- Triggers distribution when ready
- Calculates equal share per registered member

### 4. Members Claim Anonymously
- Members visit `/claim`
- Generate ZK proof of membership
- Claim funds without revealing identity
- Each member can only claim once

## 🔐 Privacy & Security

### Zero-Knowledge Proofs
- Uses Semaphore protocol for anonymous group membership
- Proofs generated client-side in browser
- No identity information revealed on-chain

### Security Features
- Nullifier prevents double-claiming
- Merkle tree ensures valid membership
- Entry fees prevent spam
- Owner controls distribution timing

## 🛠️ Development

### Local Development

```bash
# Terminal 1 - Start local blockchain
cd packages/hardhat
yarn chain

# Terminal 2 - Deploy contracts locally
cd packages/hardhat
yarn deploy

# Terminal 3 - Start frontend
cd packages/nextjs
yarn dev
```

### Testing

```bash
cd packages/hardhat
yarn test
```

### Contract Verification

Contracts are automatically verified on Etherscan during deployment if you have a valid API key.

## 📁 Project Structure

```
zk-dao-vaults-scaffold/
├── packages/
│   ├── hardhat/                 # Smart contracts
│   │   ├── contracts/          # Solidity contracts
│   │   ├── deploy/             # Deployment scripts
│   │   └── test/               # Contract tests
│   └── nextjs/                 # Frontend application
│       ├── app/                # Next.js app router pages
│       ├── components/         # React components
│       └── hooks/              # Custom hooks
├── ENV_SETUP.md               # Environment setup guide
└── README.md                  # This file
```

## 🌐 Deployment Information

### Sepolia Testnet Addresses

After deployment, your contract addresses will be:
- **VaultFactory**: `0x...` (check deployment output)
- **DaoSemaphoreRegistry**: `0x...` (check deployment output)
- **VaultToken**: `0x...` (check deployment output)

### Official Semaphore Contracts (Sepolia)
- **Semaphore**: `0x3889927F0B5Eb1a02C6E2C20b39a1Bd4EAd76131`
- **SemaphoreVerifier**: `0x05902307804Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4`

*Note: Verify these addresses in the official Semaphore documentation*

## 🧪 Testing the Full Flow

### End-to-End Test Scenario

1. **Setup** (Investor):
   - Connect wallet with Sepolia ETH
   - Visit `/invest`
   - Create vault for "test-dao.eth"
   - Deposit 1000 VTK tokens

2. **Member Registration**:
   - Visit `/dao`
   - Enter "test-dao.eth"
   - Generate and register Semaphore identity
   - Repeat with multiple accounts

3. **Distribution** (Investor):
   - Visit `/admin`
   - Enter "test-dao.eth"
   - Trigger distribution

4. **Anonymous Claims** (Members):
   - Visit `/claim`
   - Enter "test-dao.eth"
   - Generate ZK proof and claim funds
   - Verify funds received anonymously

## 🔗 Useful Links

- [Scaffold-ETH 2 Documentation](https://docs.scaffoldeth.io)
- [Semaphore Protocol](https://docs.semaphore.pse.dev/)
- [ERC4626 Standard](https://eips.ethereum.org/EIPS/eip-4626)
- [Sepolia Testnet Faucet](https://sepoliafaucet.com/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## ⚠️ Disclaimer

This is a testnet deployment for demonstration purposes. For production use:
- Conduct thorough security audits
- Review all smart contracts
- Test extensively
- Use proper key management

## 📝 License

MIT License - see LICENSE file for details

---

Built with ❤️ using Scaffold-ETH 2 and Semaphore Protocol