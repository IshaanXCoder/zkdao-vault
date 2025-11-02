import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

/**
 * Deploys VaultFactory for creating DAO vaults
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const deployVaultFactory: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  console.log("🏭 Deploying VaultFactory...");

  // Get the deployed DaoSemaphoreRegistry address
  const registryDeployment = await hre.deployments.get("DaoSemaphoreRegistry");
  const registryAddress = registryDeployment.address;

  // Semaphore Verifier address on Sepolia testnet
  const SEPOLIA_SEMAPHORE_VERIFIER_ADDRESS = process.env.SEMAPHORE_VERIFIER_ADDRESS || "0x4DeC9E3784EcC1eE002001BfE91deEf4A48931f8";
  
  if (!SEPOLIA_SEMAPHORE_VERIFIER_ADDRESS || SEPOLIA_SEMAPHORE_VERIFIER_ADDRESS === "0x05902307804Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4Ae8Ac4") {
    console.log("⚠️  Using placeholder Semaphore Verifier address. Please set SEMAPHORE_VERIFIER_ADDRESS in .env for production");
  }

  await deploy("VaultFactory", {
    from: deployer,
    // Constructor arguments: registry address, verifier address
    args: [registryAddress, SEPOLIA_SEMAPHORE_VERIFIER_ADDRESS],
    log: true,
    autoMine: true,
  });

  // Get the deployed contract
  const factory = await hre.ethers.getContract<Contract>("VaultFactory", deployer);
  console.log("✅ VaultFactory deployed at:", await factory.getAddress());
  console.log("🔗 Connected to Registry at:", registryAddress);
  console.log("🔗 Connected to Verifier at:", SEPOLIA_SEMAPHORE_VERIFIER_ADDRESS);
};

export default deployVaultFactory;
deployVaultFactory.tags = ["VaultFactory"];
deployVaultFactory.dependencies = ["DaoSemaphoreRegistry"];
