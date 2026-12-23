import { Router } from "express";
import mongoose from "mongoose";
import { authRoutes } from "../modules/auth/auth.routes.js";
import { cartRoutes } from "../modules/cart/cart.routes.js";
import { chatbotRoutes } from "../modules/chatbot/chatbot.routes.js";
import { dashboardRoutes } from "../modules/dashboard/dashboard.routes.js";
import { paymentsRoutes } from "../modules/payments/payments.routes.js";
import { transactionsRoutes } from "../modules/transactions/transactions.routes.js";
import { userRoutes } from "../modules/users/users.routes.js";
import { categoryRoutes } from "../modules/categories/categories.routes.js";
import { storeRoutes } from "../modules/stores/stores.routes.js";
import { productRoutes } from "../modules/products/products.routes.js";
import { orderRoutes } from "../modules/orders/orders.routes.js";
import { wishlistRoutes } from "../modules/wishlist/wishlist.routes.js";
import { addressRoutes } from "../modules/addresses/ddresses.routes.js";

export const routes = Router();

routes.get("/health", (_req, res) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1;

  res.status(isDatabaseConnected ? 200 : 503).json({
    success: isDatabaseConnected,
    message: isDatabaseConnected
      ? "GreenBasket API is running"
      : "Database connection unavailable",
    data: {
      server: "healthy",
      database: isDatabaseConnected ? "connected" : "disconnected",
    },
  });
});

routes.use("/auth", authRoutes);
routes.use("/users", userRoutes);
routes.use("/stores", storeRoutes);
routes.use("/products", productRoutes);
routes.use("/categories", categoryRoutes);
routes.use("/cart", cartRoutes);
routes.use("/orders", orderRoutes);
routes.use("/dashboard", dashboardRoutes);
routes.use("/addresses", addressRoutes);
routes.use("/wishlist", wishlistRoutes);
routes.use("/payments", paymentsRoutes);
routes.use("/transactions", transactionsRoutes);
routes.use("/dashboard", dashboardRoutes);
routes.use("/chatbot", chatbotRoutes);
