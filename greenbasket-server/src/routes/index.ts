import { Router } from "express";

import { authRoutes } from "../modules/auth/auth.routes.js";
import { cartRoutes } from "../modules/cart/cart.routes.js";
import { categoriesRoutes } from "../modules/categories/categories.routes.js";
import { chatbotRoutes } from "../modules/chatbot/chatbot.routes.js";
import { dashboardRoutes } from "../modules/dashboard/dashboard.routes.js";
import { ordersRoutes } from "../modules/orders/orders.routes.js";
import { paymentsRoutes } from "../modules/payments/payments.routes.js";
import { productsRoutes } from "../modules/products/products.routes.js";
import { storesRoutes } from "../modules/stores/stores.routes.js";
import { transactionsRoutes } from "../modules/transactions/transactions.routes.js";
import { usersRoutes } from "../modules/users/users.routes.js";

export const routes = Router();

routes.get("/health", (_req, res) => {
  res.status(200).json({ success: true, message: "OK" });
});

routes.use("/auth", authRoutes);
routes.use("/users", usersRoutes);
routes.use("/stores", storesRoutes);
routes.use("/products", productsRoutes);
routes.use("/categories", categoriesRoutes);
routes.use("/cart", cartRoutes);
routes.use("/orders", ordersRoutes);
routes.use("/payments", paymentsRoutes);
routes.use("/transactions", transactionsRoutes);
routes.use("/dashboard", dashboardRoutes);
routes.use("/chatbot", chatbotRoutes);
