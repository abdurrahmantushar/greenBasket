import { Router } from "express";

import { authController } from "./auth.controller.js";

export const authRoutes = Router();

authRoutes.post("/token", authController.createAccessToken);
authRoutes.post("/logout", authController.logout);