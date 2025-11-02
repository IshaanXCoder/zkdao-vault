"use client";

import { useState } from "react";
import { Identity } from "@semaphore-protocol/identity";
import { Group } from "@semaphore-protocol/group";
import { generateProof } from "@semaphore-protocol/proof";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

const ClaimPage = () => {
  const { address } = useAccount();
  const [ensName, setEnsName] = useState("");
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [isGeneratingProof, setIsGeneratingProof] = useState(false);

  // Get vault address
  const { data: vaultAddress } = useScaffoldReadContract({
    contractName: "VaultFactory",
    functionName: "getVault",
    args: [ensName],
  });

  // Check if distribution is triggered
  const { data: distributionTriggered } = useScaffoldReadContract({
    contractName: "DaoVault",
    functionName: "distributionTriggered",
    args: [],
  });

  // Get distribution per member
  const { data: distributionPerMember } = useScaffoldReadContract({
    contractName: "DaoVault",
    functionName: "distributionPerMember",
    args: [],
  });

  // Get group ID
  const { data: groupId } = useScaffoldReadContract({
    contractName: "DaoSemaphoreRegistry",
    functionName: "getGroupId",
    args: [ensName],
  });

  // Get merkle root
  const { data: merkleRoot } = useScaffoldReadContract({
    contractName: "DaoSemaphoreRegistry",
    functionName: "getMerkleRoot",
    args: [ensName],
  });

  // Claim with proof
  const { writeContractAsync: claimWithProof, isPending: isClaiming } = useScaffoldWriteContract("DaoVault");

  const loadIdentity = () => {
    if (!ensName) return;
    
    const stored = localStorage.getItem(`semaphore-identity-${ensName}`);
    if (stored) {
      try {
        const loadedIdentity = new Identity(stored);
        setIdentity(loadedIdentity);
      } catch (error) {
        console.error("Error loading identity:", error);
      }
    }
  };

  const handleClaim = async () => {
    if (!identity || !address || !groupId || !merkleRoot) {
      console.error("Missing required data for proof generation");
      return;
    }

    setIsGeneratingProof(true);

    try {
      // Create a group and add all members (this is a simplified version)
      // In a real app, you'd fetch all member commitments from the contract
      const group = new Group();
      
      // For demo purposes, we'll assume the user is in the group
      // In reality, you'd need to fetch all members from the Semaphore contract
      group.addMember(identity.commitment);

      // Generate the proof
      const message = BigInt(address); // Use recipient address as message
      const scope = BigInt(groupId); // Use group ID as scope

      const proof = await generateProof(identity, group, message, scope);

      // Submit the proof to the contract
      await claimWithProof({
        functionName: "claimWithProof",
        args: [
          BigInt(20), // merkleTreeDepth (default for Semaphore)
          BigInt(merkleRoot.toString()),
          BigInt(proof.nullifier),
          BigInt(message),
          BigInt(scope),
          [
            BigInt(proof.proof[0]),
            BigInt(proof.proof[1]),
            BigInt(proof.proof[2]),
            BigInt(proof.proof[3]),
            BigInt(proof.proof[4]),
            BigInt(proof.proof[5]),
            BigInt(proof.proof[6]),
            BigInt(proof.proof[7]),
          ],
          address,
        ],
      });

    } catch (error) {
      console.error("Error generating proof or claiming:", error);
    } finally {
      setIsGeneratingProof(false);
    }
  };

  const vaultExists = vaultAddress && vaultAddress !== "0x0000000000000000000000000000000000000000";

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold">Claim Funds</h1>
        <p className="text-base-content/70 mt-2">
          Anonymously claim your share using Zero-Knowledge proofs
        </p>
      </div>

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title">Find Your Distribution</h2>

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
              onBlur={loadIdentity}
            />
          </div>

          {ensName && (
            <div className="mt-4 space-y-4">
              {!vaultExists && (
                <div className="alert alert-error">
                  <span>❌ No vault found for {ensName}</span>
                </div>
              )}

              {vaultExists && !distributionTriggered && (
                <div className="alert alert-warning">
                  <span>⏳ Distribution not yet triggered for this vault</span>
                </div>
              )}

              {vaultExists && distributionTriggered && (
                <div className="alert alert-success">
                  <span>✅ Distribution is active!</span>
                </div>
              )}

              {distributionPerMember && (
                <div className="stat bg-base-200 rounded-lg">
                  <div className="stat-title">Amount per Member</div>
                  <div className="stat-value">{distributionPerMember.toString()} VTK</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {vaultExists && distributionTriggered && (
        <div className="card bg-base-100 shadow-xl mt-6">
          <div className="card-body">
            <h2 className="card-title">Your Identity</h2>

            {!identity ? (
              <div className="alert alert-warning">
                <span>⚠️ No identity found for {ensName}. You need to register as a member first.</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="alert alert-info">
                  <span>✅ Identity loaded for {ensName}</span>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Recipient Address</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered font-mono text-sm"
                    value={address || ""}
                    readOnly
                  />
                  <label className="label">
                    <span className="label-text-alt">Funds will be sent to your connected wallet</span>
                  </label>
                </div>

                <div className="card-actions justify-end">
                  <button
                    className="btn btn-primary"
                    onClick={handleClaim}
                    disabled={!address || isGeneratingProof || isClaiming}
                  >
                    {isGeneratingProof ? (
                      <>
                        <span className="loading loading-spinner"></span>
                        Generating Proof...
                      </>
                    ) : isClaiming ? (
                      <>
                        <span className="loading loading-spinner"></span>
                        Claiming...
                      </>
                    ) : (
                      "Claim Funds"
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="card bg-base-100 shadow-xl mt-6">
        <div className="card-body">
          <h2 className="card-title">🔐 Privacy & Security</h2>
          <ul className="list-disc list-inside space-y-2 text-sm text-base-content/70">
            <li>Your claim is completely anonymous - no one can link it to your identity</li>
            <li>Zero-Knowledge proofs ensure you're a valid member without revealing who you are</li>
            <li>Each identity can only claim once per distribution</li>
            <li>The proof generation happens locally in your browser</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ClaimPage;
