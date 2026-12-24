import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import { chatbotController } from "./chatbot.controller.js";

export const chatbotRoutes = Router();

chatbotRoutes.post(
  "/message",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many chatbot requests. Please try again later.",
    },
  }),
  chatbotController.sendMessage,
);
