import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

/**
 * Deploys DaoSemaphoreRegistry for managing DAO member groups
 * 
 * NOTE: This requires Semaphore contracts to be deployed on Sepolia first.
 * For Sepolia testnet, use the official Semaphore deployment:
 * Semaphore: 0x3889927F0B5Eb1a02C6E2C20b39a1Bd4EAd76131
 * SemaphoreVerifier: 0x5A7F6E8e5F5F5F5F5F5F5F5F5F5F5F5F5F5F5F5F (example - check official docs)
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const deploySemaphoreRegistry: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  console.log("🔐 Deploying DaoSemaphoreRegistry...");

  // Semaphore contract addresses on Sepolia testnet
  // Using the provided Semaphore address
  const SEPOLIA_SEMAPHORE_ADDRESS = process.env.SEMAPHORE_ADDRESS || "0x8A1fd199516489B0Fb7153EB5f075cDAC83c693D";
  
  if (!SEPOLIA_SEMAPHORE_ADDRESS || SEPOLIA_SEMAPHORE_ADDRESS === "0x3889927F0B5Eb1a02C6E2C20b39a1Bd4EAd76131") {
    console.log("⚠️  Using default Semaphore address. Please set SEMAPHORE_ADDRESS in .env for production");
  }

  await deploy("DaoSemaphoreRegistry", {
    from: deployer,
    // Constructor arguments: semaphore contract address
    args: [SEPOLIA_SEMAPHORE_ADDRESS],
    log: true,
    autoMine: true,
  });

  // Get the deployed contract
  const registry = await hre.ethers.getContract<Contract>("DaoSemaphoreRegistry", deployer);
  console.log("✅ DaoSemaphoreRegistry deployed at:", await registry.getAddress());
  console.log("🔗 Connected to Semaphore at:", SEPOLIA_SEMAPHORE_ADDRESS);
};

export default deploySemaphoreRegistry;
deploySemaphoreRegistry.tags = ["DaoSemaphoreRegistry"];
deploySemaphoreRegistry.dependencies = ["VaultToken"];
