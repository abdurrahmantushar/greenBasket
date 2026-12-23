
import type { Request, Response } from "express";

import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  dashboardService,
  type DashboardPeriod,
} from "./dashboard.service.js";

const allowedPeriods: DashboardPeriod[] = [
  "Daily",
  "Weekly",
  "Monthly",
];

export const dashboardController = {
  getAdminDashboard: asyncHandler(
    async (req: Request, res: Response) => {
      if (req.user?.role !== "admin") {
        throw new ApiError(403, "Admin access required");
      }

      const period = req.query.period;

      if (
        period !== undefined &&
        (typeof period !== "string" ||
          !allowedPeriods.includes(period as DashboardPeriod))
      ) {
        throw new ApiError(400, "Invalid dashboard reporting period");
      }

      const result = await dashboardService.getAdminDashboard(
        (period as DashboardPeriod) || "Daily",
      );

      return res.status(200).json(
        ApiResponse.success(
          200,
          "Admin dashboard data retrieved successfully",
          result,
        ),
      );
    },
  ),
};
