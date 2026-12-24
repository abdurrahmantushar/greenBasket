import type { Request, Response } from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { chatbotService } from "./chatbot.service.js";

export const chatbotController = {
  sendMessage: asyncHandler(async (req: Request, res: Response) => {
    console.log("[Chatbot] Controller reached");

    const result = await chatbotService.sendMessage(req.body?.message);

    console.log("[Chatbot] Service completed");

    return res.status(200).json(
      ApiResponse.success(200, "Message processed successfully", result),
    );
  }),
};