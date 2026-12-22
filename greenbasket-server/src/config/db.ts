import mongoose from "mongoose";

import { env } from "./env.js";

export async function connectDB(): Promise<void> {
  try {
    await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.info("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed", error);
  }
}
