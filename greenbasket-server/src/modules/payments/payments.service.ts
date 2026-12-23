import mongoose from "mongoose";

import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";
import { Cart } from "../cart/cart.model.js";
import { Order } from "../orders/order.model.js";
import { TransactionModel } from "../transactions/transaction.model.js";
import { User } from "../users/user.model.js";
import {
  amountsMatch,
  generateTransactionId,
  initiateSslcommerzPayment,
  toMoney,
  validateSslcommerzPayment,
} from "./sslcommerz.util.js";

type AuthUser = {
  id: string;
  role: "admin" | "manager" | "customer";
};

type InitiatePaymentInput = {
  orderId: string;
};

const getBackendBaseUrl = () => env.BACKEND_URL.replace(/\/$/, "");
const getClientBaseUrl = () => env.CLIENT_URL.replace(/\/$/, "");

const getOrderOrThrow = async (orderId: string) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new ApiError(400, "Invalid order ID");
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  return order;
};

const assertOrderOwnership = (orderUserId: string, user: AuthUser) => {
  if (user.role === "customer" && String(orderUserId) !== String(user.id)) {
    throw new ApiError(403, "You cannot access this order");
  }

  if (user.role === "manager") {
    throw new ApiError(403, "You do not have permission to initiate this payment");
  }
};

const buildCallbackUrls = (orderId: string, tranId: string) => {
  const backend = getBackendBaseUrl();
  const base = `${backend}/api/payments/callback`;
  const query = `orderId=${encodeURIComponent(orderId)}&tran_id=${encodeURIComponent(tranId)}`;

  return {
    success: `${base}/success?${query}`,
    fail: `${base}/fail?${query}`,
    cancel: `${base}/cancel?${query}`,
    ipn: `${backend}/api/payments/ipn`,
  };
};

const getCustomerInfo = async (userId: string, order: { deliveryAddress: { name: string; phone: string; address: string; city: string } }) => {
  const user = mongoose.isValidObjectId(userId)
    ? await User.findById(userId).select("name email phone")
    : null;

  const name = order.deliveryAddress.name || (user?.name as string) || "Customer";
  const email = (user?.email as string) || "noreply@greenbasket.com";
  const phone = order.deliveryAddress.phone || (user?.phone as string) || "01700000000";
  const address = order.deliveryAddress.address || "N/A";
  const city = order.deliveryAddress.city || "Dhaka";

  return { name, email, phone, address, city };
};

const getRedirectUrl = (status: "success" | "fail" | "cancel" | "pending", orderId: string, tranId?: string, reason?: string) => {
  const url = new URL(`${getClientBaseUrl()}/payment/${status}`);
  url.searchParams.set("orderId", orderId);
  if (tranId) url.searchParams.set("tran_id", tranId);
  if (reason) url.searchParams.set("reason", reason);
  return url.toString();
};

const markPaidIfEligible = async (params: {
  tranId: string;
  valId: string;
  amount: number;
  storeAmount?: number;
  currency: string;
  bankTranId?: string;
  cardType?: string;
  cardBrand?: string;
  cardIssuer?: string;
  cardIssuerCountry?: string;
  riskLevel?: number;
  riskTitle?: string;
}) => {
  const transaction = await TransactionModel.findOne({ tranId: params.tranId });

  if (!transaction) {
    throw new ApiError(404, "Transaction not found");
  }

  if (transaction.status === "paid") {
    return { transaction, order: await Order.findById(transaction.orderId), alreadyProcessed: true };
  }

  if (["cancelled", "expired"].includes(transaction.status)) {
    return { transaction, order: await Order.findById(transaction.orderId), alreadyProcessed: true };
  }

  const order = await Order.findById(transaction.orderId);

  if (!order) {
    throw new ApiError(404, "Order not found for this transaction");
  }

  if (String(order.userId) !== String(transaction.userId)) {
    throw new ApiError(400, "Transaction does not belong to the order owner");
  }

  if (!amountsMatch(params.amount, Number(order.totalAmount)) || !amountsMatch(params.amount, Number(transaction.amount))) {
    throw new ApiError(400, "Payment amount does not match the order amount");
  }

  if (params.currency.toUpperCase() !== "BDT" || String(transaction.currency).toUpperCase() !== "BDT") {
    throw new ApiError(400, "Invalid payment currency");
  }

  if (params.riskLevel === 1) {
    transaction.valId = params.valId;
    transaction.storeAmount = params.storeAmount;
    transaction.bankTranId = params.bankTranId;
    transaction.cardType = params.cardType;
    transaction.cardBrand = params.cardBrand;
    transaction.cardIssuer = params.cardIssuer;
    transaction.cardIssuerCountry = params.cardIssuerCountry;
    transaction.riskLevel = params.riskLevel;
    transaction.riskTitle = params.riskTitle;
    transaction.status = "pending";
    transaction.validatedAt = new Date();
    transaction.failureReason = "Payment held for manual verification due to gateway risk flag";
    await transaction.save();

    return { transaction, order, alreadyProcessed: false, pendingReview: true };
  }

  const session = await mongoose.startSession();
  let updatedTransaction = transaction;
  let updatedOrder = order;

  try {
    await session.withTransaction(async () => {
      const tx = await TransactionModel.findOne({ tranId: params.tranId }).session(session);
      const ord = await Order.findById(transaction.orderId).session(session);

      if (!tx || !ord) {
        throw new ApiError(404, "Payment record not found");
      }

      if (tx.status === "paid") {
        updatedTransaction = tx;
        updatedOrder = ord;
        return;
      }

      if (["cancelled", "expired"].includes(tx.status)) {
        updatedTransaction = tx;
        updatedOrder = ord;
        return;
      }

      if (ord.paymentStatus === "paid") {
        tx.status = "paid";
        tx.valId = params.valId;
        tx.validatedAt = tx.validatedAt || new Date();
        tx.paidAt = tx.paidAt || new Date();
        await tx.save({ session });
        updatedTransaction = tx;
        updatedOrder = ord;
        return;
      }

      tx.status = "paid";
      tx.valId = params.valId;
      tx.storeAmount = params.storeAmount;
      tx.bankTranId = params.bankTranId;
      tx.cardType = params.cardType;
      tx.cardBrand = params.cardBrand;
      tx.cardIssuer = params.cardIssuer;
      tx.cardIssuerCountry = params.cardIssuerCountry;
      tx.riskLevel = params.riskLevel;
      tx.riskTitle = params.riskTitle;
      tx.validatedAt = new Date();
      tx.paidAt = new Date();
      tx.failureReason = undefined;
      await tx.save({ session });

      ord.paymentStatus = "paid";
      await ord.save({ session });

      const cart = await Cart.findOne({ userId: String(ord.userId) }).session(session);
      if (cart && cart.items.length > 0) {
        const paidOrders = await Order.find({
          userId: String(ord.userId),
          paymentStatus: "paid",
        })
          .select("items.productId")
          .session(session);

        const paidProductIds = new Set(
          paidOrders.flatMap((paidOrder) =>
            paidOrder.items.map((item: { productId: unknown }) => String(item.productId)),
          ),
        );

        if (cart.items.every((item: { productId: unknown }) => paidProductIds.has(String(item.productId)))) {
          cart.items = [];
          await cart.save({ session });
        }
      }

      updatedTransaction = tx;
      updatedOrder = ord;
    });
  } finally {
    await session.endSession();
  }

  return { transaction: updatedTransaction, order: updatedOrder, alreadyProcessed: false };
};

const assertCallbackAssociation = (
  transaction: { orderId: unknown; userId: string },
  payload: Record<string, unknown>,
) => {
  const expectedOrderId = String(payload.value_a || payload.orderId || "");
  if (expectedOrderId && expectedOrderId !== String(transaction.orderId)) {
    throw new ApiError(400, "Transaction does not belong to the expected order");
  }

  const expectedUserId = String(payload.value_b || "");
  if (expectedUserId && expectedUserId !== String(transaction.userId)) {
    throw new ApiError(400, "Transaction does not belong to the expected user");
  }
};

const validateAndFinalize = async (tranId: string, valId: string, payload: Record<string, unknown> = {}) => {
  if (!tranId || !valId) {
    throw new ApiError(400, "Missing payment validation data");
  }

  const transaction = await TransactionModel.findOne({ tranId });
  if (!transaction) {
    throw new ApiError(404, "Transaction not found");
  }

  assertCallbackAssociation(transaction, payload);

  if (transaction.status === "paid") {
    return { transaction, order: await Order.findById(transaction.orderId), alreadyProcessed: true };
  }

  const validation = await validateSslcommerzPayment(valId);
  const validationStatus = String(validation.status || "").toUpperCase();
  const validatedTranId = String(validation.tran_id || tranId);
  const validatedValId = String(validation.val_id || valId);
  const amount = toMoney(validation.amount);
  const storeAmount = toMoney(validation.store_amount);
  const currency = String(validation.currency || "BDT");
  const riskLevel = validation.risk_level === undefined ? undefined : Number(validation.risk_level);

  if (validatedTranId !== String(transaction.tranId)) {
    throw new ApiError(400, "Transaction ID mismatch");
  }

  const validStatuses = new Set(["VALID", "VALIDATED"]);
  if (!validStatuses.has(validationStatus)) {
    const order = await Order.findById(transaction.orderId);
    if (!["paid", "cancelled"].includes(transaction.status) && order?.paymentStatus !== "paid") {
      transaction.status = validationStatus === "FAILED" ? "failed" : "pending";
      transaction.valId = validatedValId;
      transaction.failureReason = `Gateway validation status: ${validationStatus || "UNKNOWN"}`;
      transaction.validatedAt = new Date();
      await transaction.save();
    }
    return { transaction, order, alreadyProcessed: false, notValid: true };
  }

  if (!Number.isFinite(amount)) {
    throw new ApiError(400, "Invalid validated amount");
  }

  return markPaidIfEligible({
    tranId: String(transaction.tranId),
    valId: validatedValId,
    amount,
    storeAmount: Number.isFinite(storeAmount) ? storeAmount : undefined,
    currency,
    bankTranId: validation.bank_tran_id ? String(validation.bank_tran_id) : undefined,
    cardType: validation.card_type ? String(validation.card_type) : undefined,
    cardBrand: validation.card_brand ? String(validation.card_brand) : undefined,
    cardIssuer: validation.card_issuer ? String(validation.card_issuer) : undefined,
    cardIssuerCountry: validation.card_issuer_country ? String(validation.card_issuer_country) : undefined,
    riskLevel: Number.isFinite(riskLevel) ? riskLevel : undefined,
    riskTitle: validation.risk_title ? String(validation.risk_title) : undefined,
  });
};

export const paymentsService = {
  async initiatePayment(user: AuthUser, input: InitiatePaymentInput) {
    const order = await getOrderOrThrow(input.orderId);
    assertOrderOwnership(String(order.userId), user);

    if (user.role !== "customer") {
      throw new ApiError(403, "Only customers can initiate payments");
    }

    if (order.paymentMethod !== "sslcommerz") {
      throw new ApiError(400, "This order is not configured for SSLCommerz payment");
    }

    if (order.paymentStatus === "paid") {
      throw new ApiError(400, "This order has already been paid");
    }

    if (["cancelled", "delivered"].includes(order.orderStatus)) {
      throw new ApiError(400, "This order is not eligible for payment");
    }

    if (Number(order.totalAmount) <= 0) {
      throw new ApiError(400, "Invalid order amount");
    }

    const tranId = generateTransactionId();
    const customer = await getCustomerInfo(String(user.id), order);
    const urls = buildCallbackUrls(String(order._id), tranId);

    const transaction = await TransactionModel.create({
      orderId: order._id,
      userId: String(user.id),
      gateway: "sslcommerz",
      tranId,
      amount: Number(order.totalAmount),
      currency: "BDT",
      status: "initiated",
    });

    try {
      const gatewayResponse = await initiateSslcommerzPayment({
        total_amount: Number(order.totalAmount),
        currency: "BDT",
        tran_id: tranId,
        success_url: urls.success,
        fail_url: urls.fail,
        cancel_url: urls.cancel,
        ipn_url: urls.ipn,
        product_name: `GreenBasket Order ${order.orderNumber}`,
        product_category: "Grocery",
        product_profile: "general",
        cus_name: customer.name,
        cus_email: customer.email,
        cus_add1: customer.address,
        cus_city: customer.city,
        cus_country: "Bangladesh",
        cus_phone: customer.phone,
        shipping_method: "NO",
        num_of_item: order.items.reduce((sum: number, item: { quantity: number }) => sum + Number(item.quantity || 0), 0) || 1,
        value_a: String(order._id),
        value_b: String(user.id),
      });

      if (gatewayResponse.status !== "SUCCESS" || !gatewayResponse.GatewayPageURL) {
        transaction.status = "failed";
        transaction.failureReason = gatewayResponse.failedreason || "SSLCommerz initiation failed";
        await transaction.save();
        throw new ApiError(502, "Failed to initiate SSLCommerz payment");
      }

      transaction.sessionKey = gatewayResponse.sessionkey;
      transaction.status = "pending";
      await transaction.save();

      return {
        orderId: String(order._id),
        transactionId: String(transaction._id),
        tranId,
        gatewayUrl: gatewayResponse.GatewayPageURL,
      };
    } catch (error) {
      if (transaction.status === "initiated") {
        transaction.status = "failed";
        transaction.failureReason = error instanceof Error ? error.message : "Payment initiation failed";
        await transaction.save().catch(() => undefined);
      }
      if (error instanceof ApiError) throw error;
      throw new ApiError(502, "Failed to initiate SSLCommerz payment");
    }
  },

  async handleSuccessCallback(payload: Record<string, unknown>) {
    const tranId = String(payload.tran_id || "");
    const valId = String(payload.val_id || "");
    const orderId = String(payload.value_a || payload.orderId || "");

    const transaction = await TransactionModel.findOne({ tranId });
    const resolvedOrderId = orderId || (transaction ? String(transaction.orderId) : "");

    if (!transaction) {
      return getRedirectUrl("fail", resolvedOrderId, tranId, "transaction_not_found");
    }

    try {
      assertCallbackAssociation(transaction, payload);
      const result = await validateAndFinalize(tranId, valId, payload);
      if ((result as { pendingReview?: boolean }).pendingReview) {
        return getRedirectUrl("pending", String(transaction.orderId), tranId);
      }
      if ((result as { notValid?: boolean }).notValid) {
        return getRedirectUrl("fail", String(transaction.orderId), tranId, "validation_failed");
      }
      return getRedirectUrl("success", String(transaction.orderId), tranId);
    } catch {
      if (transaction.status === "paid") {
        return getRedirectUrl("success", String(transaction.orderId), tranId);
      }
      return getRedirectUrl("fail", String(transaction.orderId), tranId, "verification_failed");
    }
  },

  async handleFailCallback(payload: Record<string, unknown>) {
    const tranId = String(payload.tran_id || "");
    const transaction = await TransactionModel.findOne({ tranId });

    if (!transaction) {
      return getRedirectUrl("fail", String(payload.value_a || ""), tranId, "transaction_not_found");
    }

    assertCallbackAssociation(transaction, payload);

    if (transaction.status !== "paid") {
      transaction.status = "failed";
      transaction.failureReason = String(payload.error || payload.failedreason || "Payment failed");
      await transaction.save();

      const order = await Order.findById(transaction.orderId);
      if (order && order.paymentStatus !== "paid") {
        order.paymentStatus = "failed";
        await order.save();
      }
    }

    return getRedirectUrl("fail", String(transaction.orderId), tranId);
  },

  async handleCancelCallback(payload: Record<string, unknown>) {
    const tranId = String(payload.tran_id || "");
    const transaction = await TransactionModel.findOne({ tranId });

    if (!transaction) {
      return getRedirectUrl("cancel", String(payload.value_a || ""), tranId, "transaction_not_found");
    }

    assertCallbackAssociation(transaction, payload);

    if (transaction.status !== "paid") {
      transaction.status = "cancelled";
      transaction.failureReason = "Payment cancelled by customer";
      await transaction.save();

      const order = await Order.findById(transaction.orderId);
      if (order && order.paymentStatus === "failed") {
        order.paymentStatus = "pending";
        await order.save();
      }
    }

    return getRedirectUrl("cancel", String(transaction.orderId), tranId);
  },

  async handleIpn(payload: Record<string, unknown>) {
    const tranId = String(payload.tran_id || "");
    const valId = String(payload.val_id || "");
    const status = String(payload.status || "").toUpperCase();

    if (!tranId) {
      throw new ApiError(400, "Missing tran_id");
    }

    const transaction = await TransactionModel.findOne({ tranId });
    if (!transaction) {
      throw new ApiError(404, "Transaction not found");
    }

    assertCallbackAssociation(transaction, payload);

    if (transaction.status === "paid") {
      return { message: "Already processed" };
    }

    if (status === "FAILED") {
      if (transaction.status !== "paid") {
        const order = await Order.findById(transaction.orderId);
        if (order?.paymentStatus !== "paid") {
          transaction.status = "failed";
          transaction.failureReason = String(payload.error || "Payment failed");
          await transaction.save();
          if (order) {
            order.paymentStatus = "failed";
            await order.save();
          }
        }
      }
      return { message: "Failure recorded" };
    }

    if (status === "CANCELLED") {
      if (transaction.status !== "paid") {
        transaction.status = "cancelled";
        transaction.failureReason = "Payment cancelled";
        await transaction.save();
      }
      return { message: "Cancellation recorded" };
    }

    if (!valId) {
      throw new ApiError(400, "Missing val_id");
    }

    const result = await validateAndFinalize(tranId, valId, payload);
    if ((result as { pendingReview?: boolean }).pendingReview) {
      return { message: "Payment pending manual review" };
    }
    if ((result as { notValid?: boolean }).notValid) {
      return { message: "Payment not valid" };
    }

    return { message: "IPN processed" };
  },

  async getPaymentStatusByOrder(user: AuthUser, orderId: string) {
    const order = await getOrderOrThrow(orderId);
    assertOrderOwnership(String(order.userId), user);

    const transaction =
      (await TransactionModel.findOne({ orderId: order._id, status: "paid" })) ||
      (await TransactionModel.findOne({ orderId: order._id }).sort({ createdAt: -1 }));

    return {
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      totalAmount: order.totalAmount,
      currency: "BDT",
      transaction: transaction
        ? {
            id: String(transaction._id),
            tranId: transaction.tranId,
            status: transaction.status,
            amount: transaction.amount,
            currency: transaction.currency,
            gateway: transaction.gateway,
            bankTranId: transaction.bankTranId,
            cardType: transaction.cardType,
            riskLevel: transaction.riskLevel,
            riskTitle: transaction.riskTitle,
            paidAt: transaction.paidAt,
            validatedAt: transaction.validatedAt,
            failureReason: transaction.failureReason,
            createdAt: transaction.createdAt,
            updatedAt: transaction.updatedAt,
          }
        : null,
    };
  },
};
