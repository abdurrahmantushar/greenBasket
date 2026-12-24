"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Loader2, Receipt, Search } from "lucide-react";

import {
  transactionService,
  type TransactionListResponse,
  type TransactionStatus,
} from "@/services/transaction.service";

const statuses: (TransactionStatus | "")[] = [
  "",
  "initiated",
  "pending",
  "paid",
  "failed",
  "cancelled",
  "expired",
];

const statusBadge: Record<TransactionStatus, string> = {
  initiated: "bg-gray-100 text-gray-700",
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-700",
  expired: "bg-gray-100 text-gray-700",
};

interface TransactionListProps {
  admin?: boolean;
}
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function TransactionList({ admin = false }: TransactionListProps) {
    const router = useRouter();
    const { data: session, isPending } = useSession();
  const [data, setData] = useState<TransactionListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<TransactionStatus | "">("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const filters = {
        page,
        limit: 10,
        ...(status ? { status } : {}),
        ...(query.trim() ? { tranId: query.trim() } : {}),
      };
      const result = admin
        ? await transactionService.getTransactions(filters)
        : await transactionService.getMyTransactions(filters);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  }, [page, status, query, admin]);

  useEffect(() => {
    load();
  }, [load]);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQuery(search.trim());
  };
  useEffect(() => {
    if (isPending) return;

    if (!session || session.user.role !== "admin") {
      router.push("/");
    }
  }, [session, isPending, router]);

  if (isPending || !session || session.user.role !== "admin") {
    return null;
  }
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {admin ? "All Transactions" : "My Transactions"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {admin
              ? "Review payment attempts and verified gateway records across all customers."
              : "View your payment attempts and verified gateway records."}
          </p>
        </div>
        {!admin && (
          <Link
            href="/customer/orders"
            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            My Orders
          </Link>
        )}
      </div>

      <form
        onSubmit={handleFilter}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
      >
        <div className="min-w-[200px] flex-1">
          <label className="mb-1 block text-xs font-semibold text-gray-600">Transaction ID</label>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tran_id"
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#16852B]"
            />
          </div>
        </div>

        <div className="min-w-[160px]">
          <label className="mb-1 block text-xs font-semibold text-gray-600">Status</label>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as TransactionStatus | "");
              setPage(1);
            }}
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#16852B]"
          >
            {statuses.map((value) => (
              <option key={value || "all"} value={value}>
                {value ? value.charAt(0).toUpperCase() + value.slice(1) : "All statuses"}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="rounded-xl bg-[#16852B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#116D23]"
        >
          Filter
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-sm text-gray-500">
            <Loader2 size={18} className="animate-spin" />
            Loading transactions...
          </div>
        ) : error ? (
          <div className="py-14 text-center text-sm text-red-600">{error}</div>
        ) : !data || data.transactions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-14 text-center">
            <Receipt size={28} className="text-gray-300" />
            <p className="text-sm font-semibold text-gray-700">No transactions found</p>
            <p className="text-xs text-gray-500">Payment attempts will appear here once you use online payment.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Transaction ID</th>
                    <th className="px-4 py-3">Order</th>
                    {admin && <th className="px-4 py-3">User</th>}
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Gateway</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.transactions.map((tx) => {
                    const order = typeof tx.orderId === "object" ? tx.orderId : null;
                    return (
                      <tr key={tx._id} className="hover:bg-gray-50/60">
                        <td className="px-4 py-3 font-mono text-xs text-gray-800">{tx.tranId}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{order?.orderNumber || String(tx.orderId)}</td>
                        {admin && <td className="px-4 py-3 font-mono text-xs text-gray-600">{tx.userId}</td>}
                        <td className="px-4 py-3 font-semibold text-gray-900">৳{Number(tx.amount).toLocaleString()} {tx.currency}</td>
                        <td className="px-4 py-3 capitalize text-gray-600">{tx.gateway}</td>
                        <td className="px-4 py-3 text-gray-600">SSLCommerz</td>
                        <td className="px-4 py-3 text-gray-600">{new Date(tx.createdAt).toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusBadge[tx.status]}`}>
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-xs text-gray-500">
              <span>Page {data.pagination.page} of {data.pagination.totalPages} ({data.pagination.total} total)</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 disabled:opacity-40"
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <button
                  type="button"
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 disabled:opacity-40"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
