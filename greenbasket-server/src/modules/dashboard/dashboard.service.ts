
import { Order } from "../orders/order.model.js";
import { Product } from "../products/product.model.js";
import { Store } from "../stores/store.model.js";
import { User } from "../users/user.model.js";
import { TransactionModel } from "../transactions/transaction.model.js";
import mongoose from "mongoose";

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

const getManagerAnalytics = async (
  storeId: mongoose.Types.ObjectId,
  period: DashboardPeriod,
) => {
  const range = getPeriodRange(period);

  const match = {
    storeId,
    createdAt: {
      $gte: range.start,
      $lte: range.end,
    },
  };

  const [orderBuckets, orderStatuses] = await Promise.all([
    Order.aggregate<{
      _id: string;
      revenue: number;
      orders: number;
    }>([
      { $match: match },
      {
        $group: {
          _id: range.groupExpression,
          revenue: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $eq: ["$paymentStatus", "paid"] },
                    {
                      $and: [
                        { $eq: ["$paymentMethod", "cod"] },
                        { $eq: ["$orderStatus", "delivered"] },
                      ],
                    },
                  ],
                },
                "$totalAmount",
                0,
              ],
            },
          },
          orders: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate<{
      _id: string;
      value: number;
    }>([
      { $match: match },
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

  const series: {
    label: string;
    sales: number;
    orders: number;
  }[] = range.buckets.map((bucket) => {
    const data = orderMap.get(bucket.key);

    return {
      label: bucket.label,
      sales: data?.revenue || 0,
      orders: data?.orders || 0,
    };
  });

  const totals = {
    Completed: 0,
    Processing: 0,
    Pending: 0,
    Cancelled: 0,
  };

  for (const status of orderStatuses) {
    const count = Number(status.value || 0);

    if (status._id === "delivered") {
      totals.Completed += count;
    } else if (status._id === "cancelled") {
      totals.Cancelled += count;
    } else if (status._id === "pending") {
      totals.Pending += count;
    } else {
      totals.Processing += count;
    }
  }

  return {
    series,
    status: [
      { name: "Completed", value: totals.Completed, color: "#16852B" },
      { name: "Processing", value: totals.Processing, color: "#0EA5E9" },
      { name: "Pending", value: totals.Pending, color: "#F59E0B" },
      { name: "Cancelled", value: totals.Cancelled, color: "#E62E20" },
    ],
  };
};
const getManagerRecentOrders = async (
  storeId: mongoose.Types.ObjectId,
) => {
  const orders = await Order.find({ storeId })
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  const userIds = orders
    .map((order) => order.userId)
    .filter((id) => mongoose.isValidObjectId(id));

  const users = await User.find({
    _id: { $in: userIds },
  })
    .select("name email")
    .lean();

  const userMap = new Map(
    users.map((user) => [String(user._id), user]),
  );

  return orders.map((order) => {
    const user = userMap.get(String(order.userId));

    return {
      id: `#${order.orderNumber}`,
      orderId: String(order._id),
      customer: user?.name || "Unknown Customer",
      date: formatDate(order.createdAt),
      amount: Number(order.totalAmount || 0),
      payment:
        order.paymentMethod === "cod"
          ? "Cash on Delivery"
          : "SSLCommerz",
      status:
        order.orderStatus === "delivered"
          ? "Completed"
          : order.orderStatus
              .split("_")
              .map((part: string) => part.charAt(0).toUpperCase() + part.slice(1))
              .join(" "),
    };
  });
};
const getManagerTopProducts = async (
  storeId: mongoose.Types.ObjectId,
) => {
  const products = await Order.aggregate<{
    _id: mongoose.Types.ObjectId;
    name: string;
    categoryId: mongoose.Types.ObjectId;
    image?: string;
    units: number;
    revenue: number;
  }>([
    {
      $match: {
        storeId,
        $or: [
          { paymentStatus: "paid" },
          { paymentMethod: "cod", orderStatus: "delivered" },
        ],
      },
    },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.productId",
        units: { $sum: "$items.quantity" },
        revenue: {
          $sum: {
            $multiply: [
              "$items.price",
              {
                $subtract: [
                  1,
                  {
                    $divide: [
                      { $ifNull: ["$items.discount", 0] },
                      100,
                    ],
                  },
                ],
              },
              "$items.quantity",
            ],
          },
        },
      },
    },
    { $sort: { revenue: -1, units: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: Product.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 1,
        name: { $ifNull: ["$product.name", "Unknown Product"] },
        categoryId: "$product.categoryId",
        image: { $arrayElemAt: ["$product.images", 0] },
        units: 1,
        revenue: 1,
      },
    },
  ]);

  return products.map((product) => ({
    id: String(product._id),
    name: product.name,
    categoryId: product.categoryId
      ? String(product.categoryId)
      : "",
    category: "Product Category",
    units: Number(product.units || 0),
    revenue: Number(product.revenue || 0),
    image: product.image || "",
  }));
};
const getManagerInventoryAlerts = async (
  storeId: mongoose.Types.ObjectId,
) => {
  const [lowStock, outOfStock] = await Promise.all([
    Product.find({
      storeId,
      isAvailable: true,
      stock: { $gt: 0, $lte: 10 },
    })
      .select("name stock images")
      .sort({ stock: 1 })
      .limit(8)
      .lean(),

    Product.find({
      storeId,
      $or: [
        { stock: { $lte: 0 } },
        { isAvailable: false },
      ],
    })
      .select("name stock images")
      .sort({ updatedAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const formatProduct = (product: (typeof lowStock)[number]) => ({
    id: String(product._id),
    name: product.name,
    stock: Number(product.stock || 0),
    image: product.images?.[0] || "",
  });

  return {
    lowStock: lowStock.map(formatProduct),
    outOfStock: outOfStock.map(formatProduct),
  };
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
  async getManagerDashboard(
  managerId: string,
  period: DashboardPeriod = "Daily",
) {
  if (!mongoose.isValidObjectId(managerId)) {
    throw new Error("Invalid manager ID");
  }

  const validPeriod: DashboardPeriod = [
    "Daily",
    "Weekly",
    "Monthly",
  ].includes(period)
    ? period
    : "Daily";

  const store = await Store.findOne({
    managerId: new mongoose.Types.ObjectId(managerId),
    approvalStatus: "approved",
    isActive: true,
  }).lean();

  if (!store) {
    throw new Error("No approved and active store is assigned to this manager");
  }

  const storeId = new mongoose.Types.ObjectId(String(store._id));

  const revenueFilter = {
    storeId,
    $or: [
      { paymentStatus: "paid" },
      { paymentMethod: "cod", orderStatus: "delivered" },
    ],
  };

  const [
    totalProducts,
    activeProducts,
    lowStockProducts,
    outOfStockProducts,
    totalOrders,
    pendingOrders,
    completedOrders,
    revenueResult,
    analytics,
    recentOrders,
    topProducts,
    inventoryAlerts,
  ] = await Promise.all([
    Product.countDocuments({ storeId }),

    Product.countDocuments({
      storeId,
      isAvailable: true,
      stock: { $gt: 0 },
    }),

    Product.countDocuments({
      storeId,
      isAvailable: true,
      stock: { $gt: 0, $lte: 10 },
    }),

    Product.countDocuments({
      storeId,
      $or: [
        { stock: { $lte: 0 } },
        { isAvailable: false },
      ],
    }),

    Order.countDocuments({ storeId }),
    Order.countDocuments({ storeId, orderStatus: "pending" }),
    Order.countDocuments({ storeId, orderStatus: "delivered" }),

    Order.aggregate<{ total: number }>([
      { $match: revenueFilter },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalAmount" },
        },
      },
    ]),

    getManagerAnalytics(storeId, validPeriod),
    getManagerRecentOrders(storeId),
    getManagerTopProducts(storeId),
    getManagerInventoryAlerts(storeId),
  ]);

  return {
    generatedAt: new Date(),
    period: validPeriod,
    store: {
      id: String(store._id),
      name: store.name,
      address: store.address,
      phone: store.phone,
    },
    stats: {
      totalProducts,
      activeProducts,
      lowStockProducts,
      outOfStockProducts,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalRevenue: Number(revenueResult[0]?.total || 0),
    },
    analytics,
    productPerformance: topProducts,
    recentOrders,
    inventoryAlerts,
    topProducts,
  };
},

async getCustomerDashboard(userId: string) {
  if (!userId) {
    throw new Error("Customer ID is required");
  }

  const filter = { userId: String(userId) };

  const [
    totalOrders,
    pendingOrders,
    processingOrders,
    outForDeliveryOrders,
    completedOrders,
    cancelledOrders,
    recentOrders,
    spendingResult,
  ] = await Promise.all([
    Order.countDocuments(filter),

    Order.countDocuments({
      ...filter,
      orderStatus: "pending",
    }),

    Order.countDocuments({
      ...filter,
      orderStatus: {
        $in: ["confirmed", "processing", "ready_for_delivery"],
      },
    }),

    Order.countDocuments({
      ...filter,
      orderStatus: "out_for_delivery",
    }),

    Order.countDocuments({
      ...filter,
      orderStatus: "delivered",
    }),

    Order.countDocuments({
      ...filter,
      orderStatus: "cancelled",
    }),

    Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    Order.aggregate<{ total: number }>([
      {
        $match: {
          ...filter,
          $or: [
            { paymentStatus: "paid" },
            {
              paymentMethod: "cod",
              orderStatus: "delivered",
            },
          ],
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalAmount" },
        },
      },
    ]),
  ]);

  return {
    generatedAt: new Date(),
    stats: {
      totalOrders,
      pendingOrders,
      processingOrders,
      outForDeliveryOrders,
      completedOrders,
      cancelledOrders,
      totalSpent: Number(spendingResult[0]?.total || 0),
    },
    recentOrders: recentOrders.map((order) => ({
      id: `#${order.orderNumber}`,
      orderId: String(order._id),
      date: formatDate(order.createdAt),
  items: order.items.reduce(
    (total: number, item: { quantity: number }) =>
      total + Number(item.quantity || 0),
    0,
  ),
      amount: Number(order.totalAmount || 0),
      paymentMethod:
        order.paymentMethod === "cod"
          ? "Cash on Delivery"
          : "SSLCommerz",
      paymentStatus: order.paymentStatus,
      status:
        order.orderStatus === "delivered"
          ? "Delivered"
          : order.orderStatus
              .split("_")
              .map(
                (part: string) =>
                  part.charAt(0).toUpperCase() + part.slice(1),
              )
              .join(" "),
    })),
  };
},

};
