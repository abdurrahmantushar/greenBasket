
import { Order } from "../orders/order.model.js";
import { Product } from "../products/product.model.js";
import { Store } from "../stores/store.model.js";
import { User } from "../users/user.model.js";
import { TransactionModel } from "../transactions/transaction.model.js";

export type DashboardPeriod = "Daily" | "Weekly" | "Monthly";

type AnalyticsPoint = {
  label: string;
  revenue: number;
  orders: number;
  users: number;
};

type StatusPoint = {
  name: string;
  value: number;
  color: string;
};

type PeriodRange = {
  start: Date;
  end: Date;
  buckets: { key: string; label: string }[];
  groupExpression: Record<string, unknown>;
};

const DAY_MS = 24 * 60 * 60 * 1000;

const formatDate = (value: unknown): string => {
  if (!value) return "—";

  const date = new Date(value as string | number | Date);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
};

const getPeriodRange = (
  period: DashboardPeriod,
  now = new Date(),
): PeriodRange => {
  const today = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
    ),
  );

  if (period === "Daily") {
    const start = new Date(today.getTime() - 6 * DAY_MS);

    const buckets = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start.getTime() + index * DAY_MS);

      return {
        key: date.toISOString().slice(0, 10),
        label: new Intl.DateTimeFormat("en-US", {
          weekday: "short",
          timeZone: "UTC",
        }).format(date),
      };
    });

    return {
      start,
      end: now,
      buckets,
      groupExpression: {
        $dateToString: {
          format: "%Y-%m-%d",
          date: "$createdAt",
        },
      },
    };
  }

  if (period === "Weekly") {
    const dayOfWeek = (today.getUTCDay() + 6) % 7;

    const currentWeekStart = new Date(
      today.getTime() - dayOfWeek * DAY_MS,
    );

    const start = new Date(
      currentWeekStart.getTime() - 3 * 7 * DAY_MS,
    );

    const buckets = Array.from({ length: 4 }, (_, index) => {
      const date = new Date(
        start.getTime() + index * 7 * DAY_MS,
      );

      return {
        key: date.toISOString().slice(0, 10),
        label: `Week ${index + 1}`,
      };
    });

    return {
      start,
      end: now,
      buckets,
      groupExpression: {
        $dateToString: {
          format: "%Y-%m-%d",
          date: {
            $dateTrunc: {
              date: "$createdAt",
              unit: "week",
              startOfWeek: "monday",
            },
          },
        },
      },
    };
  }

  const start = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 4, 1),
  );

  const buckets = Array.from({ length: 5 }, (_, index) => {
    const date = new Date(
      Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth() - 4 + index,
        1,
      ),
    );

    return {
      key: date.toISOString().slice(0, 7),
      label: new Intl.DateTimeFormat("en-US", {
        month: "short",
        timeZone: "UTC",
      }).format(date),
    };
  });

  return {
    start,
    end: now,
    buckets,
    groupExpression: {
      $dateToString: {
        format: "%Y-%m",
        date: "$createdAt",
      },
    },
  };
};

const getAnalytics = async (period: DashboardPeriod) => {
  const range = getPeriodRange(period);

  const dateFilter = {
    createdAt: {
      $gte: range.start,
      $lte: range.end,
    },
  };

  const [orderBuckets, userBuckets, orderStatuses] = await Promise.all([
    Order.aggregate<{
      _id: string;
      revenue: number;
      orders: number;
    }>([
      { $match: dateFilter },
      {
        $group: {
          _id: range.groupExpression,
          revenue: {
            $sum: {
              $cond: [
                { $eq: ["$paymentStatus", "paid"] },
                "$totalAmount",
                0,
              ],
            },
          },
          orders: { $sum: 1 },
        },
      },
    ]),

    User.aggregate<{
      _id: string;
      users: number;
    }>([
      { $match: dateFilter },
      {
        $group: {
          _id: range.groupExpression,
          users: { $sum: 1 },
        },
      },
    ]),

    Order.aggregate<{
      _id: string;
      value: number;
    }>([
      { $match: dateFilter },
      {
        $group: {
          _id: "$orderStatus",
          value: { $sum: 1 },
        },
      },
    ]),
  ]);

  const orderMap = new Map(
    orderBuckets.map((item) => [
      item._id,
      {
        revenue: Number(item.revenue || 0),
        orders: Number(item.orders || 0),
      },
    ]),
  );

  const userMap = new Map(
    userBuckets.map((item) => [
      item._id,
      Number(item.users || 0),
    ]),
  );

  const series: AnalyticsPoint[] = range.buckets.map((bucket) => {
    const orderData = orderMap.get(bucket.key);

    return {
      label: bucket.label,
      revenue: orderData?.revenue || 0,
      orders: orderData?.orders || 0,
      users: userMap.get(bucket.key) || 0,
    };
  });

  const statusTotals = {
    Completed: 0,
    Processing: 0,
    Pending: 0,
    Cancelled: 0,
  };

  for (const status of orderStatuses) {
    const count = Number(status.value || 0);

    switch (status._id) {
      case "delivered":
        statusTotals.Completed += count;
        break;

      case "cancelled":
        statusTotals.Cancelled += count;
        break;

      case "pending":
        statusTotals.Pending += count;
        break;

      default:
        statusTotals.Processing += count;
        break;
    }
  }

  const status: StatusPoint[] = [
    {
      name: "Completed",
      value: statusTotals.Completed,
      color: "#16852B",
    },
    {
      name: "Processing",
      value: statusTotals.Processing,
      color: "#0EA5E9",
    },
    {
      name: "Pending",
      value: statusTotals.Pending,
      color: "#F59E0B",
    },
    {
      name: "Cancelled",
      value: statusTotals.Cancelled,
      color: "#E62E20",
    },
  ];

  return { series, status };
};

const getRecentOrders = async () => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  if (orders.length === 0) return [];

  const userIds = [...new Set(orders.map((order) => String(order.userId)))];

  const storeIds = [
    ...new Set(orders.map((order) => String(order.storeId))),
  ];

  const [users, stores] = await Promise.all([
    User.find({ _id: { $in: userIds } })
      .select("name email")
      .lean(),

    Store.find({ _id: { $in: storeIds } })
      .select("name address")
      .lean(),
  ]);

  const userMap = new Map(
    users.map((user) => [String(user._id), user]),
  );

  const storeMap = new Map(
    stores.map((store) => [String(store._id), store]),
  );

  return orders.map((order) => {
    const user = userMap.get(String(order.userId));
    const store = storeMap.get(String(order.storeId));

    const createdAt = (
      order as typeof order & { createdAt?: Date }
    ).createdAt;

    return {
      id: String(order.orderNumber),
      orderId: String(order._id),
      customer: user?.name || "Unknown Customer",
      customerEmail: user?.email || "",
      store: store?.name || "Unknown Store",
      date: formatDate(createdAt),
      amount: Number(order.totalAmount || 0),
      payment:
        order.paymentMethod === "cod"
          ? "Cash on Delivery"
          : "SSLCommerz",
      paymentStatus: order.paymentStatus,
      status:
        order.orderStatus === "delivered"
          ? "Completed"
          : order.orderStatus
              .split("_")
              .map(
                (part: string) =>
                  part.charAt(0).toUpperCase() + part.slice(1),
              )
              .join(" "),
    };
  });
};

const getManagerRequests = async () => {
  
  const managers = await User.find({
    requestedRole: "manager",
    managerStatus: "pending",
  })
    .select("name email createdAt requestedStoreName storeName")
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();

  return managers.map((manager) => {
const name: string =
  typeof manager.name === "string" ? manager.name : "Unknown Manager";

    const requestedStoreName =
      typeof manager["requestedStoreName"] === "string"
        ? manager["requestedStoreName"]
        : typeof manager["storeName"] === "string"
          ? manager["storeName"]
          : "Store Application";

    return {
      id: String(manager._id),
      name,
      email: manager.email || "",
      store: requestedStoreName,
      date: formatDate(manager["createdAt"]),
      initials: name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join(""),
      status: "Pending",
    };
  });
};

const getTopStores = async () => {
  const stores = await Order.aggregate<{
    _id: unknown;
    name: string;
    location: string;
    orders: number;
    revenue: number;
  }>([
    {
      $group: {
        _id: "$storeId",
        orders: { $sum: 1 },
        revenue: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "paid"] },
              "$totalAmount",
              0,
            ],
          },
        },
      },
    },
    { $sort: { revenue: -1, orders: -1 } },
    { $limit: 4 },
    {
      $lookup: {
        from: Store.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "store",
      },
    },
    {
      $unwind: {
        path: "$store",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        name: { $ifNull: ["$store.name", "Unknown Store"] },
        location: { $ifNull: ["$store.address", ""] },
        orders: 1,
        revenue: 1,
      },
    },
  ]);

  return stores.map((store) => ({
    id: String(store._id),
    name: store.name,
    location: store.location,
    orders: Number(store.orders || 0),
    revenue: Number(store.revenue || 0),
  }));
};

const getRecentTransactions = async () => {
  const transactions = await TransactionModel.find()
    .sort({ createdAt: -1 })
    .limit(4)
    .lean();

  if (transactions.length === 0) return [];

  const orderIds = [
    ...new Set(transactions.map((transaction) => String(transaction.orderId))),
  ];

  const orders = await Order.find({ _id: { $in: orderIds } })
    .select("orderNumber storeId")
    .lean();

  const storeIds = [
    ...new Set(orders.map((order) => String(order.storeId))),
  ];

  const stores = await Store.find({ _id: { $in: storeIds } })
    .select("name")
    .lean();

  const orderMap = new Map(
    orders.map((order) => [String(order._id), order]),
  );

  const storeMap = new Map(
    stores.map((store) => [String(store._id), store.name]),
  );

  return transactions.map((transaction) => {
    const order = orderMap.get(String(transaction.orderId));
    const createdAt = (
      transaction as typeof transaction & { createdAt?: Date }
    ).createdAt;

    return {
      id: String(transaction._id),
      tranId: transaction.tranId,
      orderNumber: order?.orderNumber || "Unknown Order",
      store: order
        ? storeMap.get(String(order.storeId)) || "Unknown Store"
        : "Unknown Store",
      type: "SSLCommerz Payment",
      date: formatDate(createdAt),
      amount: Number(transaction.amount || 0),
      status:
        transaction.status.charAt(0).toUpperCase() +
        transaction.status.slice(1),
      currency: transaction.currency,
    };
  });
};

export const dashboardService = {
  async getAdminDashboard(period: DashboardPeriod = "Daily") {
    const validPeriod: DashboardPeriod = [
      "Daily",
      "Weekly",
      "Monthly",
    ].includes(period)
      ? period
      : "Daily";

    const [
      totalUsers,
      totalCustomers,
      totalManagers,
      totalStores,
      activeStores,
      totalProducts,
      availableProducts,
      lowStockProducts,
      outOfStockProducts,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      pendingApprovals,
      revenueResult,
      analytics,
      recentOrders,
      managerRequests,
      topStores,
      recentTransactions,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "manager" }),

      Store.countDocuments(),
      Store.countDocuments({
        approvalStatus: "approved",
        isActive: true,
      }),

      Product.countDocuments(),
      Product.countDocuments({
        isAvailable: true,
        stock: { $gt: 0 },
      }),
      Product.countDocuments({
        isAvailable: true,
        stock: { $gt: 0, $lte: 10 },
      }),
      Product.countDocuments({
        $or: [{ stock: { $lte: 0 } }, { isAvailable: false }],
      }),

      Order.countDocuments(),
      Order.countDocuments({ orderStatus: "pending" }),
      Order.countDocuments({ orderStatus: "delivered" }),
      Order.countDocuments({ orderStatus: "cancelled" }),

      User.countDocuments({
        requestedRole: "manager",
        managerStatus: "pending",
      }),

      Order.aggregate<{ total: number }>([
        { $match: { paymentStatus: "paid" } },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalAmount" },
          },
        },
      ]),

      getAnalytics(validPeriod),
      getRecentOrders(),
      getManagerRequests(),
      getTopStores(),
      getRecentTransactions(),
    ]);

    return {
      generatedAt: new Date(),
      period: validPeriod,
      stats: {
        totalUsers,
        totalCustomers,
        totalManagers,
        totalStores,
        activeStores,
        totalProducts,
        availableProducts,
        lowStockProducts,
        outOfStockProducts,
        totalOrders,
        pendingOrders,
        deliveredOrders,
        cancelledOrders,
        platformRevenue: Number(revenueResult[0]?.total || 0),
        pendingApprovals,
      },
      analytics,
      recentOrders,
      managerRequests,
      topStores,
      recentTransactions,
    };
  },
};
