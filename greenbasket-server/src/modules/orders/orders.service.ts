
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { Cart } from "../cart/cart.model.js";
import { Product } from "../products/product.model.js";
import { Store } from "../stores/store.model.js";
import {
  Order,
  type IOrderItem,
  type OrderStatus,
} from "./order.model.js";

interface OrderUser {
  id: string;
  role: "admin" | "manager" | "customer";
}

interface OrderFilters {
  status?: OrderStatus;
  page?: number;
  limit?: number;
}

interface DeliveryAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  postalCode?: string;
}

const DELIVERY_CHARGE = 60;

const getOrderNumber = () =>
  `GB-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;

const getOrderAccess = async (orderId: string, user: OrderUser) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new ApiError(400, "Invalid order ID");
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (user.role === "customer" && String(order.userId) !== String(user.id)) {
    throw new ApiError(403, "You cannot access this order");
  }

  if (user.role === "manager") {
    const store = await Store.findById(order.storeId);

    if (!store || String(store.managerId) !== String(user.id)) {
      throw new ApiError(403, "You cannot access this store's order");
    }
  }

  return order;
};

export const orderService = {
  async createOrder(
    userId: string,
    data: {
      deliveryAddress: DeliveryAddress;
      paymentMethod: "cod" | "sslcommerz";
      note?: string;
    },
  ) {
    const session = await mongoose.startSession();

    let createdOrders: unknown[] = [];

    try {
      await session.withTransaction(async () => {
        const cart = await Cart.findOne({ userId }).session(session);

        if (!cart || cart.items.length === 0) {
          throw new ApiError(400, "Your cart is empty");
        }

        const previousOrder = await Order.findOne({ userId })
          .select("_id")
          .session(session);

        let remainingDeliveryCharge = previousOrder
          ? DELIVERY_CHARGE
          : 0;

        const groupedItems = new Map<
          string,
          {
            storeId: mongoose.Types.ObjectId;
            items: IOrderItem[];
            subtotal: number;
            discount: number;
          }
        >();

        for (const cartItem of cart.items) {
          const product = await Product.findById(
            cartItem.productId,
          ).session(session);

          if (!product || !product.isAvailable) {
            throw new ApiError(
              400,
              "One or more products are unavailable",
            );
          }

          if (product.stock < cartItem.quantity) {
            throw new ApiError(
              400,
              `${product.name} has insufficient stock`,
            );
          }

          const store = await Store.findById(product.storeId).session(
            session,
          );

          if (
            !store ||
            !store.isActive ||
            store.approvalStatus !== "approved"
          ) {
            throw new ApiError(
              400,
              `The store for ${product.name} is unavailable`,
            );
          }

          const originalAmount = product.price * cartItem.quantity;
          const discountAmount =
            (originalAmount * product.discount) / 100;

          const item: IOrderItem = {
            productId: product._id,
            name: product.name,
            image: product.images[0],
            price: product.price,
            discount: product.discount,
            quantity: cartItem.quantity,
            unit: product.unit,
          };

          const storeKey = product.storeId.toString();
          const group = groupedItems.get(storeKey);

          if (group) {
            group.items.push(item);
            group.subtotal += originalAmount;
            group.discount += discountAmount;
          } else {
            groupedItems.set(storeKey, {
              storeId: product.storeId,
              items: [item],
              subtotal: originalAmount,
              discount: discountAmount,
            });
          }
        }

        const orderPayloads = [];

        for (const group of groupedItems.values()) {
          const deliveryCharge = remainingDeliveryCharge;

          remainingDeliveryCharge = 0;

          const totalAmount =
            group.subtotal - group.discount + deliveryCharge;

          orderPayloads.push({
            orderNumber: getOrderNumber(),
            userId,
            storeId: group.storeId,
            items: group.items,
            deliveryAddress: data.deliveryAddress,
            subtotal: group.subtotal,
            deliveryCharge,
            discount: group.discount,
            totalAmount,
            paymentMethod: data.paymentMethod,
            paymentStatus: "pending" as const,
            orderStatus: "pending" as const,
            statusHistory: [
              {
                status: "pending" as const,
                updatedBy: userId,
                updatedByRole: "customer" as const,
                timestamp: new Date(),
              },
            ],
            note: data.note,
          });
        }

        for (const cartItem of cart.items) {
          const stockUpdate = await Product.updateOne(
            {
              _id: cartItem.productId,
              stock: { $gte: cartItem.quantity },
              isAvailable: true,
            },
            {
              $inc: { stock: -cartItem.quantity },
            },
            { session },
          );

          if (stockUpdate.modifiedCount !== 1) {
            throw new ApiError(
              409,
              "Product stock changed. Please review your cart",
            );
          }
        }

        createdOrders = await Order.create(orderPayloads, {
          session,
          ordered: true,
        });

        if (data.paymentMethod === "cod") {
          cart.items = [];
          await cart.save({ session });
        }
      });

      return createdOrders;
    } finally {
      await session.endSession();
    }
  },

  async getMyOrders(userId: string, filters: OrderFilters = {}) {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, Math.max(1, filters.limit || 10));

    const query = {
      userId,
      ...(filters.status ? { orderStatus: filters.status } : {}),
    };

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate("storeId", "name slug logo")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments(query),
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getOrders(user: OrderUser, filters: OrderFilters = {}) {
    if (!["admin", "manager"].includes(user.role)) {
      throw new ApiError(403, "You do not have permission");
    }

    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, Math.max(1, filters.limit || 10));

    const query: Record<string, unknown> = {};

    if (user.role === "manager") {
      if (!mongoose.isValidObjectId(user.id)) {
        throw new ApiError(400, "Invalid manager ID");
      }

      const stores = await Store.find({
        managerId: new mongoose.Types.ObjectId(user.id),
      }).select("_id");

      query.storeId = { $in: stores.map((store) => store._id) };
    }

    if (filters.status) {
      query.orderStatus = filters.status;
    }

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate("storeId", "name slug logo")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments(query),
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getOrderById(orderId: string, user: OrderUser) {
    await getOrderAccess(orderId, user);

    return Order.findById(orderId).populate(
      "storeId",
      "name slug logo address phone",
    );
  },

  async cancelOrder(orderId: string, user: OrderUser) {
    if (!["customer", "manager", "admin"].includes(user.role)) {
      throw new ApiError(403, "You do not have permission to cancel orders");
    }

    if (!mongoose.isValidObjectId(orderId)) {
      throw new ApiError(400, "Invalid order ID");
    }

    const session = await mongoose.startSession();

    try {
      let cancelledOrder = null;

      await session.withTransaction(async () => {
        const order = await Order.findById(orderId).session(session);

        if (!order) {
          throw new ApiError(404, "Order not found");
        }

        if (user.role === "customer") {
          if (String(order.userId) !== String(user.id)) {
            throw new ApiError(403, "You cannot cancel this order");
          }

          if (order.orderStatus !== "pending") {
            throw new ApiError(
              400,
              "Customers can only cancel pending orders",
            );
          }
        }

        if (user.role === "manager") {
          const store = await Store.findById(order.storeId).session(session);

          if (!store || String(store.managerId) !== String(user.id)) {
            throw new ApiError(
              403,
              "You cannot cancel this store's order",
            );
          }

          if (
            !["pending", "confirmed", "processing"].includes(
              order.orderStatus,
            )
          ) {
            throw new ApiError(
              400,
              "Managers can only cancel pending, confirmed, or processing orders",
            );
          }
        }

        if (
          user.role === "admin" &&
          !["pending", "confirmed", "processing"].includes(
            order.orderStatus,
          )
        ) {
          throw new ApiError(
            400,
            "This order can no longer be cancelled",
          );
        }

        if (order.paymentStatus === "paid") {
          throw new ApiError(
            400,
            "Paid orders require a refund before cancellation",
          );
        }

        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.productId },
            { $inc: { stock: item.quantity } },
            { session },
          );
        }

        order.orderStatus = "cancelled";
        order.statusHistory = order.statusHistory ?? [];
        order.statusHistory.push({
          status: "cancelled",
          updatedBy: user.id,
          updatedByRole: user.role,
          timestamp: new Date(),
        });

        cancelledOrder = await order.save({ session });
      });

      return cancelledOrder;
    } finally {
      await session.endSession();
    }
  },

  async updateOrderStatus(
    orderId: string,
    orderStatus: OrderStatus,
    user: OrderUser,
  ) {
    if (!["admin", "manager"].includes(user.role)) {
      throw new ApiError(403, "You do not have permission");
    }

    const order = await getOrderAccess(orderId, user);

    const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
      pending: ["confirmed"],
      confirmed: ["processing"],
      processing: ["ready_for_delivery"],
      ready_for_delivery: ["out_for_delivery"],
      out_for_delivery: ["delivered"],
      delivered: [],
      cancelled: [],
    };

    const currentStatus = order.orderStatus as OrderStatus;

    if (!allowedTransitions[currentStatus].includes(orderStatus)) {
      throw new ApiError(
        400,
        `Cannot change order status from ${currentStatus} to ${orderStatus}`,
      );
    }

    order.orderStatus = orderStatus;
    order.statusHistory = order.statusHistory ?? [];
    order.statusHistory.push({
      status: orderStatus,
      updatedBy: user.id,
      updatedByRole: user.role,
      timestamp: new Date(),
    });

    return order.save();
  },
};
