"use client";

import { useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextInput } from "@/components/EndpointCard";

export default function WalletPage() {
  const [walletQuery, setWalletQuery] = useState({
    activity_page: "1",
    activity_page_size: "20",
    deposit_page: "1",
    deposit_page_size: "10",
    deposit_status: "all",
  });

  const [deposit, setDeposit] = useState({
    amount: "1000",
    payment_method: "GCASH",
    user_reference_number: "REF-TEST-0001",
    proof_url: "https://example.com/proof.jpg",
  });

  const [withdrawal, setWithdrawal] = useState({ amount: "500" });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Wallet</h1>

      <EndpointCard
        method="GET"
        path="/ota/wallet"
        title="Balance + activity"
        description="Current wallet balance, recent activity, and outstanding deposit requests for this OTA agency."
        form={
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Field label="activity_page">
                <TextInput
                  type="number"
                  min={1}
                  value={walletQuery.activity_page}
                  onChange={(e) => setWalletQuery({ ...walletQuery, activity_page: e.target.value })}
                />
              </Field>
              <Field label="activity_page_size">
                <TextInput
                  type="number"
                  min={1}
                  max={100}
                  value={walletQuery.activity_page_size}
                  onChange={(e) => setWalletQuery({ ...walletQuery, activity_page_size: e.target.value })}
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="deposit_page">
                <TextInput
                  type="number"
                  min={1}
                  value={walletQuery.deposit_page}
                  onChange={(e) => setWalletQuery({ ...walletQuery, deposit_page: e.target.value })}
                />
              </Field>
              <Field label="deposit_page_size">
                <TextInput
                  type="number"
                  min={1}
                  max={100}
                  value={walletQuery.deposit_page_size}
                  onChange={(e) => setWalletQuery({ ...walletQuery, deposit_page_size: e.target.value })}
                />
              </Field>
            </div>
            <Field label="deposit_status" hint="active | for_verification | rejected | success | all">
              <select
                value={walletQuery.deposit_status}
                onChange={(e) => setWalletQuery({ ...walletQuery, deposit_status: e.target.value })}
                className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-slate-500"
              >
                {["all", "active", "for_verification", "rejected", "success"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </Field>
          </div>
        }
        onRun={async () =>
          await apiCall({
            method: "GET",
            path: "/wallet",
            query: walletQuery,
            group: "wallet",
          })
        }
      />

      <EndpointCard
        method="POST"
        path="/ota/wallet/deposit-request"
        title="Manual Deposit Request"
        description="Submits a top-up request requiring admin approval. You pay via PayMongo/manual transfer and provide proof. Admin verifies and credits the wallet."
        form={
          <>
            <Field label="amount">
              <TextInput
                type="number"
                min={1}
                value={deposit.amount}
                onChange={(e) => setDeposit({ ...deposit, amount: e.target.value })}
              />
            </Field>
            <Field label="payment_method" hint="e.g. GCASH, BANK_TRANSFER, PAYMONGO">
              <TextInput
                value={deposit.payment_method}
                onChange={(e) => setDeposit({ ...deposit, payment_method: e.target.value })}
              />
            </Field>
            <Field label="user_reference_number">
              <TextInput
                value={deposit.user_reference_number}
                onChange={(e) =>
                  setDeposit({ ...deposit, user_reference_number: e.target.value })
                }
              />
            </Field>
            <Field label="proof_url" hint="URL to uploaded proof of payment image">
              <TextInput
                value={deposit.proof_url}
                onChange={(e) => setDeposit({ ...deposit, proof_url: e.target.value })}
              />
            </Field>
          </>
        }
        onRun={async () =>
          await apiCall({
            method: "POST",
            path: "/wallet/deposit-request",
            body: {
              amount: Number(deposit.amount),
              payment_method: deposit.payment_method,
              user_reference_number: deposit.user_reference_number,
              proof_url: deposit.proof_url,
            },
            group: "wallet-deposit",
          })
        }
      />

      <EndpointCard
        method="POST"
        path="/ota/wallet/withdrawal-request"
        title="Withdrawal Request"
        description="Requests a cash-out from the wallet balance. Validated against current balance before queuing for admin review."
        form={
          <Field label="amount">
            <TextInput
              type="number"
              min={1}
              value={withdrawal.amount}
              onChange={(e) => setWithdrawal({ amount: e.target.value })}
            />
          </Field>
        }
        onRun={async () =>
          await apiCall({
            method: "POST",
            path: "/wallet/withdrawal-request",
            body: { amount: Number(withdrawal.amount) },
            group: "wallet-withdrawal",
          })
        }
      />

      <EndpointCard
        method="GET"
        path="/ota/wallet/withdrawal-requests"
        title="Withdrawal Request History"
        description="History of withdrawal requests from this OTA agency, with status."
        onRun={async () =>
          await apiCall({
            method: "GET",
            path: "/wallet/withdrawal-requests",
            group: "wallet-withdrawal-list",
          })
        }
      />
    </div>
  );
}
