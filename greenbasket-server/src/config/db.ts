import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async (): Promise<void> => {
  try {
    const connection = await mongoose.connect(env.MONGODB_URI);
    console.info("MongoDB connected successfully");
    console.info({
      host: connection.connection.host,
      database: connection.connection.name,
      userCollection: connection.connection.collection("user").collectionName,
    });

  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
};