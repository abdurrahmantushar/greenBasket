import "dotenv/config";
import type { IncomingMessage, ServerResponse } from "node:http";

import app from "../src/app.js";
import { connectDB } from "../src/config/db.js";

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  try {
    await connectDB();
  } catch (error) {
    // Log and continue so the health route can report DB status and other routes
    // fail through normal Express/mongoose error handling instead of crashing the function.
    console.error("Database connection failed during request:", error);
  }

  app(req, res);
}
