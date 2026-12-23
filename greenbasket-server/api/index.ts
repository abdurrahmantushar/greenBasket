
import "dotenv/config";
import type { Request, Response } from "express";

import app from "../src/app.js";
import { connectDB } from "../src/config/db.js";

export default async function handler(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    await connectDB();
  } catch (error) {
    console.error("Database connection failed during request:", error);
  }

  app(req, res);
}
