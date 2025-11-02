"use client";

import { useState } from "react";
import { formatEther } from "viem";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

const AdminPage = () => {
  const { address } = useAccount();
  const [ensName, setEnsName] = useState("");

  // Get vault address
  const { data: vaultAddress } = useScaffoldReadContract({
    contractName: "VaultFactory",
    functionName: "getVault",
    args: [ensName],
  });

  // Get vault owner
  const { data: vaultOwner } = useScaffoldReadContract({
    contractName: "DaoVault",
    functionName: "vaultOwner",
    args: [],
  });

  // Get member count
  const { data: memberCount } = useScaffoldReadContract({
    contractName: "DaoSemaphoreRegistry",
    functionName: "getMemberCount",
    args: [ensName],
  });

  // Get total assets in vault
  const { data: totalAssets } = useScaffoldReadContract({
    contractName: "DaoVault",
    functionName: "totalAssets",
    args: [],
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

  // Trigger distribution
  const { writeContractAsync: triggerDistribution, isPending: isTriggering } = useScaffoldWriteContract("DaoVault");

  const handleTriggerDistribution = async () => {
    try {
      await triggerDistribution({
        functionName: "distribute",
        args: [],
      });
    } catch (error) {
      console.error("Error triggering distribution:", error);
    }
  };

  const vaultExists = vaultAddress && vaultAddress !== "0x0000000000000000000000000000000000000000";
  const isOwner = address && vaultOwner && address.toLowerCase() === vaultOwner.toLowerCase();

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-base-content/70 mt-2">
          Manage your DAO vault and trigger distributions
        </p>
      </div>

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title">Find Your Vault</h2>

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
          </div>

          {ensName && !vaultExists && (
            <div className="alert alert-error">
              <span>❌ No vault found for {ensName}</span>
            </div>
          )}

          {vaultExists && !isOwner && (
            <div className="alert alert-warning">
              <span>⚠️ You are not the owner of this vault</span>
            </div>
          )}
        </div>
      </div>

      {vaultExists && isOwner && (
        <>
          <div className="card bg-base-100 shadow-xl mt-6">
            <div className="card-body">
              <h2 className="card-title">Vault Statistics</h2>
              
              <div className="stats stats-vertical lg:stats-horizontal shadow">
                <div className="stat">
                  <div className="stat-title">Total Assets</div>
                  <div className="stat-value text-primary">
                    {totalAssets ? formatEther(totalAssets) : "0"} VTK
                  </div>
                </div>

                <div className="stat">
                  <div className="stat-title">Registered Members</div>
                  <div className="stat-value text-secondary">
                    {memberCount ? memberCount.toString() : "0"}
                  </div>
                </div>

                {distributionPerMember && (
                  <div className="stat">
                    <div className="stat-title">Per Member</div>
                    <div className="stat-value text-accent">
                      {formatEther(distributionPerMember)} VTK
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4">
                <p className="text-sm text-base-content/70">
                  <strong>Vault Address:</strong> {vaultAddress}
                </p>
              </div>
            </div>
          </div>

          <div className="card bg-base-100 shadow-xl mt-6">
            <div className="card-body">
              <h2 className="card-title">Distribution Control</h2>

              {distributionTriggered ? (
                <div className="space-y-4">
                  <div className="alert alert-success">
                    <span>✅ Distribution has been triggered!</span>
                  </div>
                  <div className="text-sm text-base-content/70">
                    <p>Members can now claim their funds anonymously.</p>
                    <p>Each member can claim: <strong>{distributionPerMember ? formatEther(distributionPerMember) : "0"} VTK</strong></p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="alert alert-info">
                    <span>ℹ️ Distribution is ready to be triggered</span>
                  </div>

                  {memberCount && totalAssets && (
                    <div className="bg-base-200 p-4 rounded-lg">
                      <h3 className="font-semibold mb-2">Distribution Preview</h3>
                      <p>Total Assets: {formatEther(totalAssets)} VTK</p>
                      <p>Members: {memberCount.toString()}</p>
                      <p>Per Member: {formatEther(totalAssets / memberCount)} VTK</p>
                    </div>
                  )}

                  {(!memberCount || memberCount === BigInt(0)) && (
                    <div className="alert alert-warning">
                      <span>⚠️ No members registered yet. Distribution cannot be triggered.</span>
                    </div>
                  )}

                  {(!totalAssets || totalAssets === BigInt(0)) && (
                    <div className="alert alert-warning">
                      <span>⚠️ No assets in vault. Deposit funds first.</span>
                    </div>
                  )}

                  <div className="card-actions justify-end">
                    <button
                      className="btn btn-primary"
                      onClick={handleTriggerDistribution}
                      disabled={
                        isTriggering ||
                        !memberCount ||
                        memberCount === BigInt(0) ||
                        !totalAssets ||
                        totalAssets === BigInt(0)
                      }
                    >
                      {isTriggering ? (
                        <>
                          <span className="loading loading-spinner"></span>
                          Triggering...
                        </>
                      ) : (
                        "Trigger Distribution"
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card bg-base-100 shadow-xl mt-6">
            <div className="card-body">
              <h2 className="card-title">⚠️ Important Notes</h2>
              <ul className="list-disc list-inside space-y-2 text-sm text-base-content/70">
                <li>Once distribution is triggered, no more deposits can be made to this vault</li>
                <li>Members will be able to claim their funds anonymously using ZK proofs</li>
                <li>Each member can only claim once per distribution</li>
                <li>Make sure all intended members have registered before triggering</li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminPage;
