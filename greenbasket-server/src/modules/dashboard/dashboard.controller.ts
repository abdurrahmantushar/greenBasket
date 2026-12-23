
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

const getPeriod = (period: unknown): DashboardPeriod => {
  if (
    period !== undefined &&
    (typeof period !== "string" ||
      !allowedPeriods.includes(period as DashboardPeriod))
  ) {
    throw new ApiError(400, "Invalid dashboard reporting period");
  }

  return (period as DashboardPeriod) || "Daily";
};

export const dashboardController = {
  getAdminDashboard: asyncHandler(
    async (req: Request, res: Response) => {
      if (req.user?.role !== "admin") {
        throw new ApiError(403, "Admin access required");
      }

      const result = await dashboardService.getAdminDashboard(
        getPeriod(req.query.period),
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

  getManagerDashboard: asyncHandler(
    async (req: Request, res: Response) => {
      if (
        !req.user ||
        req.user.role !== "manager" ||
        typeof req.user.id !== "string"
      ) {
        throw new ApiError(403, "Manager access required");
      }

      const result = await dashboardService.getManagerDashboard(
        req.user.id,
        getPeriod(req.query.period),
      );

      return res.status(200).json(
        ApiResponse.success(
          200,
          "Manager dashboard data retrieved successfully",
          result,
        ),
      );
    },
  ),

  getCustomerDashboard: asyncHandler(
    async (req: Request, res: Response) => {
      if (
        !req.user ||
        req.user.role !== "customer" ||
        typeof req.user.id !== "string"
      ) {
        throw new ApiError(403, "Customer access required");
      }

      const result = await dashboardService.getCustomerDashboard(
        req.user.id,
      );

      return res.status(200).json(
        ApiResponse.success(
          200,
          "Customer dashboard data retrieved successfully",
          result,
        ),
      );
    },
  ),
};
