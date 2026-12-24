import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import { upload } from "../../middlewares/upload.middleware.js";
import { authController } from "./auth.controller.js";

export const authRoutes = Router();

authRoutes.post("/token", authController.createAccessToken);
authRoutes.post(
  "/profile-image",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many image uploads. Please try again later.",
    },
  }),
  upload.single("image"),
  authController.uploadProfileImage,
);
authRoutes.post("/logout", authController.logout);