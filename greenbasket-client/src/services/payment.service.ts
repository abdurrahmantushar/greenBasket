import { api } from "@/lib/axios";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface InitiatePaymentResponse {
  orderId: string;
  transactionId: string;
  tranId: string;
  gatewayUrl: string;
}

export interface PaymentStatusTransaction {
  id: string;
  tranId: string;
  status: "initiated" | "pending" | "paid" | "failed" | "cancelled" | "expired";
  amount: number;
  currency: string;
  gateway: string;
  bankTranId?: string;
  cardType?: string;
  riskLevel?: number;
  riskTitle?: string;
  paidAt?: string;
  validatedAt?: string;
  failureReason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaymentStatusResponse {
  orderId: string;
  orderNumber: string;
  paymentMethod: "cod" | "sslcommerz";
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  orderStatus: string;
  totalAmount: number;
  currency: string;
  transaction: PaymentStatusTransaction | null;
}

export const paymentService = {
  initiatePayment: async (orderId: string): Promise<InitiatePaymentResponse> => {
    const { data } = await api.post<ApiResponse<InitiatePaymentResponse>>(
      "/payments/initiate",
      { orderId },
    );
    return data.data;
  },

  getPaymentStatusByOrder: async (orderId: string): Promise<PaymentStatusResponse> => {
    const { data } = await api.get<ApiResponse<PaymentStatusResponse>>(
      `/payments/status/${orderId}`,
    );
    return data.data;
  },
};
