"use client";

import { useState } from "react";
import { parseEther } from "viem";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

const InvestPage = () => {
  const { address } = useAccount();
  const [ensName, setEnsName] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [entryFee, setEntryFee] = useState("100"); // 1% default
  const [step, setStep] = useState<"create" | "deposit">("create");
  const [createdVault, setCreatedVault] = useState<string>("");

  // Read VaultToken address
  const { data: vaultTokenAddress } = useScaffoldReadContract({
    contractName: "VaultToken",
    functionName: "getAddress",
  });

  // Check if vault exists
  const { data: existingVault } = useScaffoldReadContract({
    contractName: "VaultFactory",
    functionName: "getVault",
    args: [ensName],
  });

  // Create vault
  const { writeContractAsync: createVault, isPending: isCreating } = useScaffoldWriteContract("VaultFactory");

  // Approve tokens
  const { writeContractAsync: approveTokens, isPending: isApproving } = useScaffoldWriteContract("VaultToken");

  // Deposit to vault
  const { writeContractAsync: depositToVault, isPending: isDepositing } = useScaffoldWriteContract("DaoVault");

  const handleCreateVault = async () => {
    if (!ensName || !vaultTokenAddress) return;

    try {
      await createVault({
        functionName: "createVault",
        args: [ensName, vaultTokenAddress, BigInt(entryFee)],
      });

      const vaultAddress = await existingVault;
      setCreatedVault(vaultAddress || "");
      setStep("deposit");
    } catch (error) {
      console.error("Error creating vault:", error);
    }
  };

  const handleDeposit = async () => {
    if (!depositAmount || !createdVault) return;

    try {
      const amount = parseEther(depositAmount);

      // First approve tokens
      await approveTokens({
        functionName: "approve",
        args: [createdVault, amount],
      });

      // Then deposit
      await depositToVault({
        contractName: "DaoVault",
        functionName: "deposit",
        args: [amount, address],
      });
    } catch (error) {
      console.error("Error depositing:", error);
    }
  };

  if (!address) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-2xl font-bold mb-4">Connect Your Wallet</h1>
        <p>Please connect your wallet to create a vault</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold">Create Investment Vault</h1>
        <p className="text-base-content/70 mt-2">
          Create a vault for a DAO and deposit funds for distribution
        </p>
      </div>

      {step === "create" && (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h2 className="card-title">Step 1: Create Vault</h2>

            <div className="form-control">
              <label className="label">
                <span className="label-text">ENS Domain Name</span>
              </label>
              <input
                type="text"
                placeholder="e.g., blocsoc.eth"
                className="input input-bordered"
                value={ensName}
                onChange={e => setEnsName(e.target.value)}
              />
              <label className="label">
                <span className="label-text-alt">The DAO's ENS domain name</span>
              </label>
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Entry Fee (basis points)</span>
              </label>
              <input
                type="number"
                placeholder="100"
                className="input input-bordered"
                value={entryFee}
                onChange={e => setEntryFee(e.target.value)}
              />
              <label className="label">
                <span className="label-text-alt">100 = 1%, 1000 = 10%</span>
              </label>
            </div>

            {existingVault && existingVault !== "0x0000000000000000000000000000000000000000" && (
              <div className="alert alert-warning">
                <span>⚠️ A vault already exists for this ENS domain!</span>
              </div>
            )}

            <div className="card-actions justify-end">
              <button
                className="btn btn-primary"
                onClick={handleCreateVault}
                disabled={!ensName || isCreating || (existingVault && existingVault !== "0x0000000000000000000000000000000000000000")}
              >
                {isCreating ? <span className="loading loading-spinner"></span> : "Create Vault"}
              </button>
            </div>
          </div>
        </div>
      )}

      {step === "deposit" && (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h2 className="card-title">Step 2: Deposit Funds</h2>
            <p className="text-sm text-base-content/70">Vault created at: {createdVault}</p>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Deposit Amount (VTK)</span>
              </label>
              <input
                type="number"
                placeholder="1000"
                className="input input-bordered"
                value={depositAmount}
                onChange={e => setDepositAmount(e.target.value)}
              />
              <label className="label">
                <span className="label-text-alt">Amount of VTK tokens to deposit</span>
              </label>
            </div>

            <div className="card-actions justify-end">
              <button className="btn btn-outline" onClick={() => setStep("create")}>
                Back
              </button>
              <button
                className="btn btn-primary"
                onClick={handleDeposit}
                disabled={!depositAmount || isApproving || isDepositing}
              >
                {isApproving || isDepositing ? <span className="loading loading-spinner"></span> : "Deposit Funds"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 text-center">
        <div className="steps">
          <div className={`step ${step === "create" ? "step-primary" : "step-success"}`}>Create Vault</div>
          <div className={`step ${step === "deposit" ? "step-primary" : ""}`}>Deposit Funds</div>
        </div>
      </div>
    </div>
  );
};

export default InvestPage;
