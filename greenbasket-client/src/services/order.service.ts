
import { api } from "@/lib/axios";

import type { ProductStore } from "./product.service";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "sslcommerz";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export type OrderUpdatedByRole = "admin" | "manager" | "customer";

export interface OrderStatusHistory {
  status: OrderStatus;
  updatedBy: string;
  updatedByRole: OrderUpdatedByRole;
  timestamp: string;
}

export interface DeliveryAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  postalCode?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  image?: string;
  price: number;
  discount: number;
  quantity: number;
  unit: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  userId: string;
  storeId: string | ProductStore;
  items: OrderItem[];
  deliveryAddress: DeliveryAddress;
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  statusHistory: OrderStatusHistory[];
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderData {
  deliveryAddress: DeliveryAddress;
  paymentMethod: PaymentMethod;
  note?: string;
}

export interface OrderFilters {
  status?: OrderStatus;
  page?: number;
  limit?: number;
}

export interface OrderPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface OrderListResponse {
  orders: Order[];
  pagination: OrderPagination;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const orderService = {
  createOrder: async (payload: CreateOrderData): Promise<Order[]> => {
    const { data } = await api.post<ApiResponse<Order[]>>(
      "/orders",
      payload,
    );

    return data.data;
  },

  getMyOrders: async (
    filters: OrderFilters = {},
  ): Promise<OrderListResponse> => {
    const { data } = await api.get<ApiResponse<OrderListResponse>>(
      "/orders/my-orders",
      { params: filters },
    );

    return data.data;
  },

  getOrders: async (
    filters: OrderFilters = {},
  ): Promise<OrderListResponse> => {
    const { data } = await api.get<ApiResponse<OrderListResponse>>(
      "/orders",
      { params: filters },
    );

    return data.data;
  },

  getOrderById: async (id: string): Promise<Order> => {
    const { data } = await api.get<ApiResponse<Order>>(
      `/orders/${id}`,
    );

    return data.data;
  },

  cancelOrder: async (id: string): Promise<Order> => {
    const { data } = await api.patch<ApiResponse<Order>>(
      `/orders/${id}/cancel`,
    );

    return data.data;
  },

  updateOrderStatus: async (
    id: string,
    orderStatus: Exclude<OrderStatus, "pending" | "cancelled">,
  ): Promise<Order> => {
    const { data } = await api.patch<ApiResponse<Order>>(
      `/orders/${id}/status`,
      { orderStatus },
    );

    return data.data;
  },
};
