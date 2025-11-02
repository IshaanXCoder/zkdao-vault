"use client";

import Link from "next/link";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { Address } from "~~/components/scaffold-eth";

const Home: NextPage = () => {
  const { address: connectedAddress } = useAccount();

  return (
    <>
      <div className="flex items-center flex-col grow pt-10">
        <div className="px-5 max-w-4xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <h1 className="text-4xl font-bold">ZK DAO Vaults</h1>
            <p className="text-xl text-base-content/70">
              Anonymous distribution vaults for DAOs using Zero-Knowledge proofs
            </p>
          </div>

          <div className="flex justify-center items-center space-x-2 flex-col mb-8">
            <p className="my-2 font-medium">Connected Address:</p>
            <Address address={connectedAddress} />
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h2 className="card-title">💰 Invest</h2>
                <p className="text-base-content/70">
                  Create a vault and deposit funds for a DAO distribution
                </p>
                <div className="card-actions justify-end">
                  <Link href="/invest" className="btn btn-primary">
                    Create Vault
                  </Link>
                </div>
              </div>
            </div>

            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h2 className="card-title">👥 Join DAO</h2>
                <p className="text-base-content/70">
                  Register as a member of a DAO using your ENS domain
                </p>
                <div className="card-actions justify-end">
                  <Link href="/dao" className="btn btn-outline">
                    Find DAO
                  </Link>
                </div>
              </div>
            </div>

            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h2 className="card-title">🎯 Claim</h2>
                <p className="text-base-content/70">
                  Anonymously claim your share using ZK proofs
                </p>
                <div className="card-actions justify-end">
                  <Link href="/claim" className="btn btn-outline">
                    Find Claim
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="card bg-base-100 shadow-xl mt-8">
            <div className="card-body">
              <h2 className="card-title">🔄 How It Works</h2>
              <ol className="list-decimal list-inside space-y-2 text-base-content/70">
                <li>Investors create vaults linked to ENS domains</li>
                <li>DAO members register their identity commitments</li>
                <li>Investors trigger distribution of funds</li>
                <li>Members claim anonymously using Semaphore ZK proofs</li>
              </ol>
            </div>
          </div>
        </div>

        <div className="grow bg-base-300 w-full mt-16 px-8 py-12">
          <div className="flex justify-center items-center gap-12 flex-col md:flex-row">
            <div className="flex flex-col bg-base-100 px-10 py-10 text-center items-center max-w-xs rounded-3xl">
              <div className="text-4xl mb-4">🔧</div>
              <p>
                Interact with smart contracts using the{" "}
                <Link href="/debug" passHref className="link">
                  Debug Contracts
                </Link>{" "}
                tab.
              </p>
            </div>
            <div className="flex flex-col bg-base-100 px-10 py-10 text-center items-center max-w-xs rounded-3xl">
              <div className="text-4xl mb-4">🔍</div>
              <p>
                Explore transactions with the{" "}
                <Link href="/blockexplorer" passHref className="link">
                  Block Explorer
                </Link>{" "}
                tab.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;