
import { api } from "@/lib/axios";

export type DashboardPeriod = "Daily" | "Weekly" | "Monthly";

export interface AdminDashboardStats {
  totalUsers: number;
  totalCustomers: number;
  totalManagers: number;
  totalStores: number;
  activeStores: number;
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  platformRevenue: number;
  pendingApprovals: number;
}

export interface AnalyticsPoint {
  label: string;
  revenue: number;
  orders: number;
  users: number;
}

export interface StatusPoint {
  name: string;
  value: number;
  color: string;
}

export interface RecentAdminOrder {
  id: string;
  orderId: string;
  customer: string;
  customerEmail: string;
  store: string;
  date: string;
  amount: number;
  payment: string;
  paymentStatus: string;
  status: string;
}

export interface ManagerRequest {
  id: string;
  name: string;
  email: string;
  store: string;
  date: string;
  initials: string;
  status: string;
}

export interface TopStore {
  id: string;
  name: string;
  location: string;
  orders: number;
  revenue: number;
}

export interface RecentTransaction {
  id: string;
  tranId: string;
  orderNumber: string;
  store: string;
  type: string;
  date: string;
  amount: number;
  status: string;
  currency: string;
}

export interface AdminDashboardData {
  generatedAt: string;
  period: DashboardPeriod;
  stats: AdminDashboardStats;
  analytics: {
    series: AnalyticsPoint[];
    status: StatusPoint[];
  };
  recentOrders: RecentAdminOrder[];
  managerRequests: ManagerRequest[];
  topStores: TopStore[];
  recentTransactions: RecentTransaction[];
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const dashboardService = {
  getAdminDashboard: async (
    period: DashboardPeriod = "Daily",
  ): Promise<AdminDashboardData> => {
    const { data } = await api.get<ApiResponse<AdminDashboardData>>(
      "/dashboard/admin",
      {
        params: { period },
      },
    );

    return data.data;
  },
};
