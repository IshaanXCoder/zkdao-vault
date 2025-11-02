import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

/**
 * Creates a test DAO vault for demonstration purposes
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const createTestVault: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();

  console.log("🧪 Creating test DAO vault...");

  // Get deployed contracts
  const factory = await hre.ethers.getContract<Contract>("VaultFactory", deployer);
  const vaultToken = await hre.ethers.getContract<Contract>("VaultToken", deployer);

  const testEnsName = "test-dao.eth";
  const entryFeeBps = 100; // 1% entry fee

  // Check if vault already exists
  const existingVault = await factory.getVault(testEnsName);
  if (existingVault !== "0x0000000000000000000000000000000000000000") {
    console.log("✅ Test vault already exists at:", existingVault);
    return;
  }

  // Create the vault
  console.log("📝 Creating vault for:", testEnsName);
  const tx = await factory.createVault(testEnsName, await vaultToken.getAddress(), entryFeeBps);
  await tx.wait();

  const vaultAddress = await factory.getVault(testEnsName);
  console.log("✅ Test vault created at:", vaultAddress);
  console.log("🏷️  ENS name:", testEnsName);
  console.log("💰 Asset token:", await vaultToken.getAddress());
  console.log("💸 Entry fee:", entryFeeBps / 100, "%");

  // Mint some tokens to the deployer for testing
  const mintAmount = hre.ethers.parseEther("10000"); // 10,000 tokens
  const mintTx = await vaultToken.mint(deployer, mintAmount);
  await mintTx.wait();
  console.log("🪙 Minted", hre.ethers.formatEther(mintAmount), "VTK tokens to deployer for testing");
};

export default createTestVault;
createTestVault.tags = ["TestVault"];
createTestVault.dependencies = ["VaultFactory"];
