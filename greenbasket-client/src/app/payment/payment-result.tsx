"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock3, Loader2, XCircle, AlertCircle } from "lucide-react";

import { paymentService, type PaymentStatusResponse } from "@/services/payment.service";

export type UiStatus = "success" | "fail" | "cancel" | "pending";

const statusConfig: Record<UiStatus, { title: string; description: string; tone: string; icon: typeof CheckCircle2 }> = {
  success: {
    title: "Payment Successful",
    description: "Your payment has been verified successfully.",
    tone: "text-green-700 bg-green-50 border-green-200",
    icon: CheckCircle2,
  },
  fail: {
    title: "Payment Failed",
    description: "The payment could not be completed. You can try again from your orders page.",
    tone: "text-red-700 bg-red-50 border-red-200",
    icon: XCircle,
  },
  cancel: {
    title: "Payment Cancelled",
    description: "You cancelled the payment. Your order is still available for payment.",
    tone: "text-amber-700 bg-amber-50 border-amber-200",
    icon: AlertCircle,
  },
  pending: {
    title: "Payment Pending",
    description: "Your payment is pending verification. Please check the latest status below.",
    tone: "text-blue-700 bg-blue-50 border-blue-200",
    icon: Clock3,
  },
};

function LoadingShell() {
  return (
    <div className="min-h-screen bg-[#F6FBF7] px-4 py-10">
      <div className="mx-auto flex max-w-2xl items-center justify-center gap-2 rounded-2xl border border-gray-100 bg-white p-10 text-sm text-gray-600 shadow-sm">
        <Loader2 size={18} className="animate-spin" />
        Checking verified payment status...
      </div>
    </div>
  );
}

function PaymentResultContent({ status }: { status: UiStatus }) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "";
  const tranId = searchParams.get("tran_id") || "";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PaymentStatusResponse | null>(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      if (!orderId) {
        setError("Missing order information. Please open this page from your order.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const result = await paymentService.getPaymentStatusByOrder(orderId);
        if (!mounted) return;
        setData(result);
        setError(null);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Failed to load payment status.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [orderId]);

  const verified = useMemo(() => {
    if (!data) return null;

    if (data.paymentStatus === "paid") {
      return {
        status: "success" as const,
        title: "Payment Verified",
        description: "Your payment was verified by the server and your order is marked as paid.",
      };
    }

    if (data.transaction?.status === "pending" || data.transaction?.status === "initiated") {
      return {
        status: "pending" as const,
        title: "Payment Pending Verification",
        description: "We have not received final verified confirmation for this payment yet.",
      };
    }

    if (data.transaction?.status === "cancelled") {
      return {
        status: "cancel" as const,
        title: "Payment Cancelled",
        description: "This payment attempt was cancelled. You can try again.",
      };
    }

    if (data.transaction?.status === "failed") {
      return {
        status: "fail" as const,
        title: "Payment Not Completed",
        description: "This payment attempt failed or could not be verified.",
      };
    }

    return {
      status,
      title: statusConfig[status].title,
      description: statusConfig[status].description,
    };
  }, [data, status]);

  const displayStatus: UiStatus = verified?.status || status;
  const cfg = statusConfig[displayStatus];
  const Icon = cfg.icon;

  return (
    <div className="min-h-screen bg-[#F6FBF7] px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium ${cfg.tone}`}>
          <Icon size={16} />
          {displayStatus.toUpperCase()}
        </div>

        <h1 className="mt-4 text-2xl font-bold text-gray-900">{verified?.title || cfg.title}</h1>
        <p className="mt-2 text-sm leading-6 text-gray-600">{verified?.description || cfg.description}</p>

        {tranId && (
          <p className="mt-3 text-xs text-gray-500">
            Transaction reference: <span className="font-medium text-gray-700">{tranId}</span>
          </p>
        )}

        <div className="mt-6 rounded-xl bg-gray-50 p-4">
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Loader2 size={16} className="animate-spin" />
              Checking verified payment status...
            </div>
          ) : error ? (
            <div className="text-sm text-red-600">{error}</div>
          ) : data ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-4"><span className="text-gray-500">Order</span><span className="font-medium text-gray-900">{data.orderNumber}</span></div>
              <div className="flex justify-between gap-4"><span className="text-gray-500">Order ID</span><span className="font-mono text-xs text-gray-800">{data.orderId}</span></div>
              <div className="flex justify-between gap-4"><span className="text-gray-500">Amount</span><span className="font-medium text-gray-900">৳{Number(data.totalAmount).toLocaleString()}</span></div>
              <div className="flex justify-between gap-4"><span className="text-gray-500">Payment Method</span><span className="font-medium text-gray-900">{data.paymentMethod}</span></div>
              <div className="flex justify-between gap-4"><span className="text-gray-500">Payment Status</span><span className="font-medium text-gray-900">{data.paymentStatus}</span></div>
              <div className="flex justify-between gap-4"><span className="text-gray-500">Order Status</span><span className="font-medium text-gray-900">{data.orderStatus}</span></div>
              {data.transaction?.tranId && (
                <div className="flex justify-between gap-4"><span className="text-gray-500">Gateway Tran ID</span><span className="font-mono text-xs text-gray-800">{data.transaction.tranId}</span></div>
              )}
              {data.transaction?.status && (
                <div className="flex justify-between gap-4"><span className="text-gray-500">Transaction Status</span><span className="font-medium text-gray-900">{data.transaction.status}</span></div>
              )}
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/customer/orders"
            className="rounded-xl bg-[#16852B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#116D23]"
          >
            View My Orders
          </Link>
          <Link
            href="/products"
            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Continue Shopping
          </Link>
        </div>

        <p className="mt-5 text-xs text-gray-500">
          Status shown here is based on verified server-side payment records.
        </p>
      </div>
    </div>
  );
}

export default function PaymentResult({ status }: { status: UiStatus }) {
  return (
    <Suspense fallback={<LoadingShell />}>
      <PaymentResultContent status={status} />
    </Suspense>
  );
}
