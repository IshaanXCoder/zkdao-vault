import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import { Contract } from "ethers";

/**
 * Deploys VaultToken (VTK) for use with DAO vaults
 *
 * @param hre HardhatRuntimeEnvironment object.
 */
const deployVaultToken: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  console.log("🪙 Deploying VaultToken...");

  await deploy("VaultToken", {
    from: deployer,
    // Constructor arguments: name, symbol, decimals, initialSupply, owner
    args: [
      "Vault Token", // name
      "VTK", // symbol
      18, // decimals
      1000000, // initial supply (1M tokens)
      deployer, // owner
    ],
    log: true,
    autoMine: true,
  });

  // Get the deployed contract
  const vaultToken = await hre.ethers.getContract<Contract>("VaultToken", deployer);
  console.log("✅ VaultToken deployed at:", await vaultToken.getAddress());
  console.log("📊 Initial supply:", await vaultToken.totalSupply());
};

export default deployVaultToken;
deployVaultToken.tags = ["VaultToken"];
