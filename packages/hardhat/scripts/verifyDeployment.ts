import { ethers } from "hardhat";

async function main() {
  console.log("🔍 Verifying deployed contracts...");

  // Contract addresses from deployment
  const VAULT_TOKEN_ADDRESS = "0x892cBF94a12ef0A2EAb4757337326F1CDB15ad5D";
  const REGISTRY_ADDRESS = "0x01100cFfCc7Ad4C9c208c4DAb80D6FBf0991314f";
  const FACTORY_ADDRESS = "0x5567356c307a248c14964A1d870A007467672278";
  const TEST_VAULT_ADDRESS = "0x2fB56a757d15e1f6ADdcC2A5f252877C2781FCE6";

  // Get contract instances
  const vaultToken = await ethers.getContractAt("VaultToken", VAULT_TOKEN_ADDRESS);
  const registry = await ethers.getContractAt("DaoSemaphoreRegistry", REGISTRY_ADDRESS);
  const factory = await ethers.getContractAt("VaultFactory", FACTORY_ADDRESS);

  console.log("\n📊 VaultToken Info:");
  console.log("- Address:", await vaultToken.getAddress());
  console.log("- Name:", await vaultToken.name());
  console.log("- Symbol:", await vaultToken.symbol());
  console.log("- Total Supply:", ethers.formatEther(await vaultToken.totalSupply()), "VTK");

  console.log("\n🏭 VaultFactory Info:");
  console.log("- Address:", await factory.getAddress());
  console.log("- Vault Count:", (await factory.vaultCount()).toString());
  console.log("- Test Vault Address:", await factory.getVault("test-dao.eth"));

  console.log("\n🔐 DaoSemaphoreRegistry Info:");
  console.log("- Address:", await registry.getAddress());
  console.log("- Semaphore Address:", await registry.semaphore());
  console.log("- Test DAO Group ID:", (await registry.getGroupId("test-dao.eth")).toString());
  console.log("- Test DAO Member Count:", (await registry.getMemberCount("test-dao.eth")).toString());

  // Check if test vault exists and get its info
  if (TEST_VAULT_ADDRESS !== "0x0000000000000000000000000000000000000000") {
    const testVault = await ethers.getContractAt("DaoVault", TEST_VAULT_ADDRESS);
    console.log("\n🧪 Test Vault Info:");
    console.log("- Address:", await testVault.getAddress());
    console.log("- ENS Name:", await testVault.ensName());
    console.log("- Total Assets:", ethers.formatEther(await testVault.totalAssets()), "VTK");
    console.log("- Distribution Triggered:", await testVault.distributionTriggered());
  }

  console.log("\n✅ All contracts verified successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
