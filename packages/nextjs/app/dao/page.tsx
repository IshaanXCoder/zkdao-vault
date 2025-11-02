"use client";

import { useState } from "react";
import { Identity } from "@semaphore-protocol/identity";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

const DaoPage = () => {
  const [ensName, setEnsName] = useState("");
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [identityCommitment, setIdentityCommitment] = useState<string>("");

  // Check if vault exists for this ENS
  const { data: vaultAddress } = useScaffoldReadContract({
    contractName: "VaultFactory",
    functionName: "getVault",
    args: [ensName],
  });

  // Get member count
  const { data: memberCount } = useScaffoldReadContract({
    contractName: "DaoSemaphoreRegistry",
    functionName: "getMemberCount",
    args: [ensName],
  });

  // Check if already a member
  const { data: isMember } = useScaffoldReadContract({
    contractName: "DaoSemaphoreRegistry",
    functionName: "isMember",
    args: [ensName, identityCommitment ? BigInt(identityCommitment) : BigInt(0)],
  });

  // Register member
  const { writeContractAsync: registerMember, isPending: isRegistering } = useScaffoldWriteContract("DaoSemaphoreRegistry");

  const generateIdentity = () => {
    const newIdentity = new Identity();
    setIdentity(newIdentity);
    setIdentityCommitment(newIdentity.commitment.toString());
    
    // Store in localStorage for later use
    localStorage.setItem(`semaphore-identity-${ensName}`, newIdentity.toString());
  };

  const loadStoredIdentity = () => {
    if (!ensName) return;
    
    const stored = localStorage.getItem(`semaphore-identity-${ensName}`);
    if (stored) {
      try {
        const loadedIdentity = new Identity(stored);
        setIdentity(loadedIdentity);
        setIdentityCommitment(loadedIdentity.commitment.toString());
      } catch (error) {
        console.error("Error loading stored identity:", error);
      }
    }
  };

  const handleRegister = async () => {
    if (!ensName || !identityCommitment) return;

    try {
      await registerMember({
        functionName: "registerMember",
        args: [ensName, BigInt(identityCommitment)],
      });
    } catch (error) {
      console.error("Error registering member:", error);
    }
  };

  const vaultExists = vaultAddress && vaultAddress !== "0x0000000000000000000000000000000000000000";

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold">Join DAO</h1>
        <p className="text-base-content/70 mt-2">
          Register as a member to participate in anonymous distributions
        </p>
      </div>

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title">Find Your DAO</h2>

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
              onBlur={loadStoredIdentity}
            />
          </div>

          {ensName && (
            <div className="mt-4 space-y-4">
              {vaultExists ? (
                <div className="alert alert-success">
                  <span>✅ Vault found for {ensName}!</span>
                </div>
              ) : (
                <div className="alert alert-warning">
                  <span>⚠️ No vault found for {ensName}. Ask the DAO to create one first.</span>
                </div>
              )}

              {memberCount !== undefined && (
                <div className="stat bg-base-200 rounded-lg">
                  <div className="stat-title">Current Members</div>
                  <div className="stat-value">{memberCount.toString()}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {vaultExists && (
        <div className="card bg-base-100 shadow-xl mt-6">
          <div className="card-body">
            <h2 className="card-title">Your Identity</h2>

            {!identity ? (
              <div className="space-y-4">
                <p className="text-base-content/70">
                  Generate a Semaphore identity to join this DAO anonymously.
                </p>
                <button className="btn btn-primary" onClick={generateIdentity}>
                  Generate Identity
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Identity Commitment</span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered font-mono text-sm"
                    value={identityCommitment}
                    readOnly
                  />
                  <label className="label">
                    <span className="label-text-alt">This is your public commitment (safe to share)</span>
                  </label>
                </div>

                {isMember ? (
                  <div className="alert alert-success">
                    <span>✅ You are already registered as a member!</span>
                  </div>
                ) : (
                  <div className="card-actions justify-end">
                    <button className="btn btn-outline" onClick={generateIdentity}>
                      Generate New Identity
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={handleRegister}
                      disabled={isRegistering}
                    >
                      {isRegistering ? <span className="loading loading-spinner"></span> : "Register as Member"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="card bg-base-100 shadow-xl mt-6">
        <div className="card-body">
          <h2 className="card-title">💡 How It Works</h2>
          <ul className="list-disc list-inside space-y-2 text-sm text-base-content/70">
            <li>Your identity is generated locally and never leaves your device</li>
            <li>Only your commitment (a hash) is registered on-chain</li>
            <li>You can prove membership without revealing your identity</li>
            <li>Keep your identity safe - you'll need it to claim funds later</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DaoPage;
