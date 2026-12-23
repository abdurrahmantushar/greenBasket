import { api } from "@/lib/axios";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type TransactionStatus =
  | "initiated"
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "expired";

export interface TransactionOrder {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt?: string;
  userId?: string;
}

export interface TransactionRecord {
  _id: string;
  orderId: string | TransactionOrder;
  userId: string;
  gateway: "sslcommerz";
  tranId: string;
  sessionKey?: string;
  valId?: string;
  amount: number;
  currency: string;
  storeAmount?: number;
  status: TransactionStatus;
  bankTranId?: string;
  cardType?: string;
  cardBrand?: string;
  cardIssuer?: string;
  cardIssuerCountry?: string;
  riskLevel?: number;
  riskTitle?: string;
  failureReason?: string;
  validatedAt?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TransactionListResponse {
  transactions: TransactionRecord[];
  pagination: TransactionPagination;
}

export interface TransactionFilters {
  page?: number;
  limit?: number;
  status?: TransactionStatus;
  tranId?: string;
  orderId?: string;
  from?: string;
  to?: string;
}

export const transactionService = {
  getMyTransactions: async (filters: TransactionFilters = {}): Promise<TransactionListResponse> => {
    const { data } = await api.get<ApiResponse<TransactionListResponse>>(
      "/transactions/my-transactions",
      { params: filters },
    );
    return data.data;
  },

  getTransactions: async (filters: TransactionFilters = {}): Promise<TransactionListResponse> => {
    const { data } = await api.get<ApiResponse<TransactionListResponse>>(
      "/transactions",
      { params: filters },
    );
    return data.data;
  },

  getTransactionById: async (id: string): Promise<TransactionRecord> => {
    const { data } = await api.get<ApiResponse<TransactionRecord>>(`/transactions/${id}`);
    return data.data;
  },
};
