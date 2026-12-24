"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  CreditCard,
  Banknote,
  ShoppingBag,
  Loader2,
  Truck,
  PackageCheck,
  Plus,
  CheckCircle2,
  Home,
  BriefcaseBusiness,
  MapPinned,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-context";
import {
  orderService,
  type CreateOrderData,
  type PaymentMethod,
  type Order,
} from "@/services/order.service";
import { paymentService } from "@/services/payment.service";
import {
  addressService,
  type Address,
} from "@/services/address.service";
import { useSession } from "@/lib/auth-client";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isCustomer = session?.user?.role === "customer";

  const {
    items,
    subtotal,
    deliveryCharge,
    total,
    totalSavings,
    clearCart,
    deliveryLoading,
    hasPreviousOrder,
  } = useCart();

  const [loading, setLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [note, setNote] = useState("");
  const [pendingSslOrders, setPendingSslOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (isPending) return;

    if (!session || !isCustomer) {
      router.replace("/");
    }
  }, [session, isPending, isCustomer, router]);

  useEffect(() => {
    setPendingSslOrders([]);
  }, [paymentMethod]);

  useEffect(() => {
    if (isPending || !isCustomer) return;

    let isMounted = true;

    const fetchAddresses = async () => {
      try {
        setAddressLoading(true);

        const data = await addressService.getAllAddresses();

        if (!isMounted) return;

        setAddresses(data);

        const defaultAddress = data.find(
          (address) => address.isDefault,
        );

        setSelectedAddressId(
          defaultAddress?._id || data[0]?._id || "",
        );
      } catch (error) {
        if (!isMounted) return;

        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load delivery addresses.",
        );
      } finally {
        if (isMounted) {
          setAddressLoading(false);
        }
      }
    };

    void fetchAddresses();

    return () => {
      isMounted = false;
    };
  }, [isPending, isCustomer]);

  const selectedAddress = addresses.find(
    (address) => address._id === selectedAddressId,
  );

  const handleCheckout = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();

    if (isPending || !isCustomer) return;

    if (addressLoading) {
      toast.error("Please wait while we load your addresses.");
      return;
    }

    if (!selectedAddress) {
      toast.error("Please select a delivery address.");
      return;
    }

    if (deliveryLoading || hasPreviousOrder === null) {
      toast.error("Please wait while we verify your delivery charge.");
      return;
    }

    if (paymentMethod === "cod" && items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    if (
      paymentMethod === "sslcommerz" &&
      items.length === 0 &&
      pendingSslOrders.length === 0
    ) {
      toast.error("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      const payload: CreateOrderData = {
        deliveryAddress: {
          name: selectedAddress.fullName,
          phone: selectedAddress.phone,
          address: [selectedAddress.address, selectedAddress.area]
            .filter(Boolean)
            .join(", "),
          city: selectedAddress.city,
          ...(selectedAddress.postalCode
            ? { postalCode: selectedAddress.postalCode }
            : {}),
        },
        paymentMethod,
        ...(note.trim() ? { note: note.trim() } : {}),
      };

      let orders = pendingSslOrders;

      if (paymentMethod === "cod" || orders.length === 0) {
        const createdOrders = await orderService.createOrder(payload);

        if (!createdOrders || createdOrders.length === 0) {
          throw new Error("Order could not be created.");
        }

        orders = createdOrders;
      }

      if (paymentMethod === "cod") {
        await clearCart();
        toast.success("Your order has been placed successfully!");
        router.push("/customer/orders");
        return;
      }

      const unpaidSslOrders = orders.filter(
        (order) =>
          order.paymentMethod === "sslcommerz" &&
          order.paymentStatus !== "paid",
      );

      if (unpaidSslOrders.length === 0) {
        throw new Error("No payable SSLCommerz order was found.");
      }

      setPendingSslOrders(unpaidSslOrders);

      const [firstOrder, ...remainingOrders] = unpaidSslOrders;
      const initiation = await paymentService.initiatePayment(firstOrder._id);

      if (!initiation?.gatewayUrl) {
        throw new Error("Payment gateway URL was not returned.");
      }

      if (remainingOrders.length > 0) {
        toast.info(
          "Multiple store orders were created. Complete this payment first, then pay remaining orders from your orders page.",
        );
      }

      window.location.assign(initiation.gatewayUrl);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong while placing your order.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#16852B] focus:ring-2 focus:ring-[#16852B]/10";

  const getAddressIcon = (label: Address["label"]) => {
    switch (label) {
      case "home":
        return <Home size={19} />;
      case "office":
        return <BriefcaseBusiness size={19} />;
      default:
        return <MapPinned size={19} />;
    }
  };

  const getAddressLabel = (label: Address["label"]) => {
    return label.charAt(0).toUpperCase() + label.slice(1);
  };

  if (isPending || !session || !isCustomer) {
    return null;
  }

  if (items.length === 0 && !loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-[#16852B]">
          <ShoppingBag size={36} />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          Your Cart is Empty
        </h1>
        <p className="mt-2 max-w-sm text-sm text-gray-500">
          Add some fresh products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 rounded-xl bg-[#16852B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#116D23]"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#F7FAF7] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/customer/cart"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#16852B]"
        >
          <ArrowLeft size={17} />
          Back to Cart
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#16852B]">
            Secure Checkout
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
            Complete Your Order
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Select your delivery address and choose your payment method.
          </p>
        </div>

        <form onSubmit={handleCheckout}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-[#16852B]">
                      <MapPin size={21} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        Delivery Address
                      </h2>
                      <p className="text-xs text-gray-500">
                        Where should we deliver your groceries?
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/customer/addresses"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#16852B]/20 px-3 py-2 text-xs font-semibold text-[#16852B] transition hover:bg-green-50"
                  >
                    <Plus size={15} />
                    Add New Address
                  </Link>
                </div>

                {addressLoading ? (
                  <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-gray-500">
                    <Loader2
                      size={27}
                      className="animate-spin text-[#16852B]"
                    />
                    <p className="text-sm">Loading your saved addresses...</p>
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-10 text-center">
                    <MapPin
                      size={32}
                      className="mx-auto text-gray-400"
                    />
                    <h3 className="mt-3 font-bold text-gray-800">
                      No Saved Address Found
                    </h3>
                    <p className="mt-2 text-sm text-gray-500">
                      Please add a delivery address before placing your order.
                    </p>
                    <Link
                      href="/customer/addresses"
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#16852B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#116D23]"
                    >
                      <Plus size={17} />
                      Add Delivery Address
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {addresses.map((address) => {
                      const isSelected =
                        selectedAddressId === address._id;

                      return (
                        <button
                          key={address._id}
                          type="button"
                          onClick={() =>
                            setSelectedAddressId(address._id)
                          }
                          className={`relative rounded-xl border p-4 text-left transition ${isSelected
                              ? "border-[#16852B] bg-green-50/70 ring-1 ring-[#16852B]"
                              : "border-gray-200 hover:border-[#16852B]/50"
                            }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`flex h-10 w-10 items-center justify-center rounded-xl ${isSelected
                                    ? "bg-[#16852B] text-white"
                                    : "bg-gray-100 text-gray-500"
                                  }`}
                              >
                                {getAddressIcon(address.label)}
                              </div>

                              <div>
                                <p className="text-sm font-bold text-gray-900">
                                  {getAddressLabel(address.label)}
                                </p>
                                {address.isDefault && (
                                  <span className="mt-0.5 inline-block rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700">
                                    Default
                                  </span>
                                )}
                              </div>
                            </div>

                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${isSelected
                                  ? "border-[#16852B] bg-[#16852B] text-white"
                                  : "border-gray-300"
                                }`}
                            >
                              {isSelected && (
                                <CheckCircle2 size={14} />
                              )}
                            </span>
                          </div>

                          <div className="mt-4 space-y-2">
                            <p className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                              <User
                                size={14}
                                className="shrink-0 text-gray-400"
                              />
                              {address.fullName}
                            </p>

                            <p className="flex items-center gap-2 text-xs text-gray-600">
                              <Phone
                                size={14}
                                className="shrink-0 text-gray-400"
                              />
                              {address.phone}
                            </p>

                            <p className="flex items-start gap-2 text-xs leading-5 text-gray-600">
                              <MapPin
                                size={14}
                                className="mt-0.5 shrink-0 text-gray-400"
                              />
                              <span>
                                {address.address}, {address.area},{" "}
                                {address.city}
                                {address.postalCode
                                  ? ` - ${address.postalCode}`
                                  : ""}
                              </span>
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-[#16852B]">
                    <CreditCard size={21} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Payment Method
                    </h2>
                    <p className="text-xs text-gray-500">
                      Select how you want to pay.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${paymentMethod === "cod"
                        ? "border-[#16852B] bg-green-50 ring-1 ring-[#16852B]"
                        : "border-gray-200 hover:border-gray-300"
                      }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#16852B] shadow-sm">
                      <Banknote size={23} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        Cash on Delivery
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Pay when your order arrives.
                      </p>
                    </div>
                    <span
                      className={`ml-auto h-4 w-4 shrink-0 rounded-full border-2 ${paymentMethod === "cod"
                          ? "border-[#16852B] bg-[#16852B] ring-2 ring-white"
                          : "border-gray-300"
                        }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("sslcommerz")}
                    className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${paymentMethod === "sslcommerz"
                        ? "border-[#16852B] bg-green-50 ring-1 ring-[#16852B]"
                        : "border-gray-200 hover:border-gray-300"
                      }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#16852B] shadow-sm">
                      <CreditCard size={22} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        Online Payment
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Pay securely with SSLCommerz.
                      </p>
                    </div>
                    <span
                      className={`ml-auto h-4 w-4 shrink-0 rounded-full border-2 ${paymentMethod === "sslcommerz"
                          ? "border-[#16852B] bg-[#16852B] ring-2 ring-white"
                          : "border-gray-300"
                        }`}
                    />
                  </button>
                </div>

                {paymentMethod === "sslcommerz" && (
                  <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                    You will be redirected to SSLCommerz to complete payment securely.
                    Your order will be confirmed only after verified payment.
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <h2 className="mb-4 text-lg font-bold text-gray-900">
                  Order Note
                </h2>
                <textarea
                  name="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Any special delivery instructions? (Optional)"
                  rows={3}
                  maxLength={500}
                  className={`${inputClass} resize-none`}
                />
              </section>
            </div>

            <aside className="lg:col-span-1">
              <div className="sticky top-6 space-y-5">
                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="mb-5 text-lg font-bold text-gray-900">
                    Order Summary
                  </h2>

                  <div className="mb-5 max-h-64 space-y-4 overflow-y-auto">
                    {items.map((item) => (
                      <div key={item.id} className="flex gap-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-50">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-gray-300">
                              <ShoppingBag size={20} />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-semibold text-gray-800">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {item.quantity} × ৳
                            {item.price.toLocaleString()}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-bold text-gray-900">
                          ৳
                          {(item.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 border-t border-dashed border-gray-200 pt-4 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="font-semibold text-gray-900">
                        ৳{subtotal.toLocaleString()}
                      </span>
                    </div>

                    {totalSavings > 0 && (
                      <div className="flex justify-between text-green-700">
                        <span>Product Savings</span>
                        <span className="font-semibold">
                          -৳{totalSavings.toLocaleString()}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between text-gray-600">
                      <span className="flex items-center gap-2">
                        <Truck size={15} />
                        Delivery Charge
                      </span>
                      <span className="font-semibold text-gray-900">
                        {deliveryLoading
                          ? "Checking..."
                          : hasPreviousOrder === null
                            ? "Unavailable"
                            : deliveryCharge === 0
                              ? "FREE"
                              : `৳${deliveryCharge}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-xs font-medium text-green-800">
                      <PackageCheck size={17} className="shrink-0" />
                      {hasPreviousOrder === false
                        ? "Your first delivery is free!"
                        : hasPreviousOrder === true
                          ? "Standard delivery charge: ৳60"
                          : "Verifying your delivery eligibility..."}
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="font-bold text-gray-900">
                        Total Amount
                      </span>
                      <span className="text-2xl font-extrabold text-[#16852B]">
                        ৳{total.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      loading ||
                      items.length === 0 ||
                      addressLoading ||
                      !selectedAddress ||
                      deliveryLoading ||
                      hasPreviousOrder === null
                    }
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#16852B] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#116D23] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={19} className="animate-spin" />
                        Placing Order...
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={19} />
                        {paymentMethod === "sslcommerz" ? "Proceed to Payment" : "Place Order"}
                      </>
                    )}
                  </button>

                  <div className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-gray-400">
                    <ShieldCheck size={15} />
                    Secure checkout
                  </div>
                </section>

                <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
                  <div className="flex gap-3">
                    <Truck size={21} className="shrink-0 text-[#16852B]" />
                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        Freshness Guaranteed
                      </p>
                      <p className="mt-1 text-xs leading-5 text-gray-600">
                        We carefully prepare and deliver your groceries fresh
                        to your doorstep.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
