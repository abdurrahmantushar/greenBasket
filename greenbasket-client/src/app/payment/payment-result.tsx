
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock3,
  Loader2,
  XCircle,
  AlertCircle,
  ArrowRight,
  ShoppingBag,
  Package,
  CreditCard,
  Hash,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Leaf,
} from "lucide-react";

import {
  paymentService,
  type PaymentStatusResponse,
} from "@/services/payment.service";

export type UiStatus = "success" | "fail" | "cancel" | "pending";

const statusConfig: Record<
  UiStatus,
  {
    title: string;
    subtitle: string;
    description: string;
    icon: typeof CheckCircle2;
    color: string;
    light: string;
    border: string;
    gradient: string;
    label: string;
  }
> = {
  success: {
    title: "Payment Successful!",
    subtitle: "Thank you for shopping with GreenBasket.",
    description:
      "Your payment has been successfully verified. Your order is now confirmed as paid.",
    icon: CheckCircle2,
    color: "text-green-700",
    light: "bg-green-50",
    border: "border-green-200",
    gradient: "from-green-500 to-emerald-600",
    label: "Payment Verified",
  },
  fail: {
    title: "Payment Failed",
    subtitle: "Don't worry, your order information is safe.",
    description:
      "Unfortunately, your payment could not be completed. You can try making the payment again from your orders.",
    icon: XCircle,
    color: "text-red-600",
    light: "bg-red-50",
    border: "border-red-200",
    gradient: "from-red-500 to-rose-600",
    label: "Payment Failed",
  },
  cancel: {
    title: "Payment Cancelled",
    subtitle: "Your shopping journey isn't over yet.",
    description:
      "You cancelled this payment attempt. Your order is still available, and you can try again whenever you're ready.",
    icon: AlertCircle,
    color: "text-amber-600",
    light: "bg-amber-50",
    border: "border-amber-200",
    gradient: "from-amber-400 to-orange-500",
    label: "Payment Cancelled",
  },
  pending: {
    title: "Payment Processing",
    subtitle: "We're waiting for payment confirmation.",
    description:
      "Your payment is being verified by the payment gateway. Please check the latest status before trying again.",
    icon: Clock3,
    color: "text-blue-600",
    light: "bg-blue-50",
    border: "border-blue-200",
    gradient: "from-blue-500 to-indigo-600",
    label: "Pending Verification",
  },
};

function LoadingShell() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6FBF7] px-4 py-10">
      <div className="flex w-full max-w-md flex-col items-center rounded-3xl border border-gray-100 bg-white p-10 text-center shadow-xl shadow-green-900/5">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-green-50">
          <Loader2 size={30} className="animate-spin text-[#16852B]" />
        </div>
        <h2 className="mt-5 text-lg font-bold text-gray-900">
          Verifying Your Payment
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Please wait while we securely check your payment status.
        </p>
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
        setError(
          "Missing order information. Please open this page from your order.",
        );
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

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load payment status.",
        );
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
        title: "Payment Verified!",
        description:
          "Your payment was verified by the server and your order is marked as paid.",
      };
    }

    if (
      data.transaction?.status === "pending" ||
      data.transaction?.status === "initiated"
    ) {
      return {
        status: "pending" as const,
        title: "Payment Pending Verification",
        description:
          "We have not received final verified confirmation for this payment yet.",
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
        description:
          "This payment attempt failed or could not be verified.",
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

  const formatLabel = (value: string) =>
    value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F6FBF7] px-4 py-8 sm:py-12">
      <div className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-green-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 size-96 rounded-full bg-emerald-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-center justify-center gap-2"
        >
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#16852B] text-white shadow-lg shadow-green-700/20">
            <Leaf size={23} />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-gray-900">
            Green<span className="text-[#16852B]">Basket</span>
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-2xl shadow-green-900/5"
        >
          <div className="px-6 pb-8 pt-10 text-center sm:px-12 sm:pt-12">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 180 }}
              className={`relative mx-auto flex size-24 items-center justify-center rounded-full bg-gradient-to-br ${cfg.gradient} text-white shadow-xl`}
            >
              <div className="absolute inset-[-9px] rounded-full border border-current opacity-15" />
              <Icon size={47} strokeWidth={1.8} />
            </motion.div>

            <div
              className={`mx-auto mt-7 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold ${cfg.light} ${cfg.color} ${cfg.border}`}
            >
              <span className="size-2 rounded-full bg-current" />
              {cfg.label}
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              {verified?.title || cfg.title}
            </h1>

            <p className="mt-2 text-sm font-medium text-gray-500">
              {cfg.subtitle}
            </p>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-gray-600">
              {verified?.description || cfg.description}
            </p>

            {tranId && (
              <div className="mx-auto mt-5 inline-flex max-w-full items-center gap-2 rounded-xl bg-gray-50 px-4 py-2.5">
                <Hash size={15} className="shrink-0 text-gray-400" />
                <span className="text-xs text-gray-500">
                  Transaction Ref:
                </span>
                <span className="truncate font-mono text-xs font-semibold text-gray-800">
                  {tranId}
                </span>
              </div>
            )}
          </div>

          <div className="border-y border-gray-100 bg-[#FAFCFA] px-6 py-7 sm:px-10">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt size={19} className="text-[#16852B]" />
                <h2 className="font-bold text-gray-900">Order Summary</h2>
              </div>
              <span className="text-xs font-medium text-gray-400">
                Payment details
              </span>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-gray-100 bg-white p-8 text-sm text-gray-500">
                <Loader2 size={18} className="animate-spin text-[#16852B]" />
                Checking verified payment status...
              </div>
            ) : error ? (
              <div className="flex gap-3 rounded-2xl border border-red-100 bg-red-50 p-4">
                <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-500" />
                <div>
                  <p className="text-sm font-semibold text-red-700">
                    Unable to retrieve order details
                  </p>
                  <p className="mt-1 text-xs leading-5 text-red-600">
                    {error}
                  </p>
                </div>
              </div>
            ) : data ? (
              <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
                <div className="flex items-center justify-between gap-4 border-b border-gray-100 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-green-50 text-[#16852B]">
                      <Package size={19} />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Order Number</p>
                      <p className="mt-0.5 text-sm font-bold text-gray-900">
                        {data.orderNumber}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      data.paymentStatus === "paid"
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {formatLabel(data.paymentStatus)}
                  </span>
                </div>

                <div className="space-y-4 p-4">
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-gray-500">Order ID</span>
                    <span className="max-w-[60%] truncate font-mono text-xs text-gray-800">
                      {data.orderId}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 text-sm">
                    <span className="flex items-center gap-2 text-gray-500">
                      <CreditCard size={15} />
                      Payment Method
                    </span>
                    <span className="font-semibold text-gray-800">
                      {formatLabel(data.paymentMethod)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-gray-500">Order Status</span>
                    <span className="font-semibold text-gray-800">
                      {formatLabel(data.orderStatus)}
                    </span>
                  </div>

                  {data.transaction?.tranId && (
                    <div className="flex items-center justify-between gap-4 text-sm">
                      <span className="text-gray-500">Gateway Tran ID</span>
                      <span className="max-w-[60%] truncate font-mono text-xs text-gray-800">
                        {data.transaction.tranId}
                      </span>
                    </div>
                  )}

                  {data.transaction?.status && (
                    <div className="flex items-center justify-between gap-4 text-sm">
                      <span className="text-gray-500">Transaction Status</span>
                      <span className="font-semibold text-gray-800">
                        {formatLabel(data.transaction.status)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-dashed border-gray-200 bg-green-50/70 px-4 py-5">
                  <span className="text-sm font-semibold text-gray-700">
                    Total Amount
                  </span>
                  <span className="text-2xl font-extrabold text-[#16852B]">
                    ৳{Number(data.totalAmount).toLocaleString("en-BD")}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-gray-100 bg-white p-6 text-center text-sm text-gray-500">
                No payment details available.
              </div>
            )}
          </div>

          <div className="px-6 py-7 sm:px-10">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <ShieldCheck size={16} className="text-[#16852B]" />
              Payment status is based on verified server-side records.
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link
                href="/customer/orders"
                className="group flex items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-700/15 transition hover:-translate-y-0.5 hover:bg-[#116D23]"
              >
                <ShoppingBag size={17} />
                View My Orders
                <ArrowRight
                  size={16}
                  className="transition group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/products"
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3.5 text-sm font-bold text-gray-700 transition hover:border-green-200 hover:bg-green-50"
              >
                Continue Shopping
              </Link>
            </div>

            {(displayStatus === "fail" ||
              displayStatus === "cancel") && (
              <div className="mt-4 rounded-xl bg-amber-50 p-3.5 text-center text-xs leading-5 text-amber-700">
                Your order details are preserved. You can review your order and
                retry payment if it is still available.
              </div>
            )}
          </div>
        </motion.div>

        <p className="mt-6 text-center text-xs text-gray-400">
          Fresh groceries, delivered with care. © GreenBasket
        </p>
      </div>
    </main>
  );
}

export default function PaymentResult({ status }: { status: UiStatus }) {
  return (
    <Suspense fallback={<LoadingShell />}>
      <PaymentResultContent status={status} />
    </Suspense>
  );
}
