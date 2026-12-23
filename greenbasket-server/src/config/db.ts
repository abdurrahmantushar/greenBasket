import mongoose from "mongoose";
import { env } from "./env.js";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var __mongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = globalThis.__mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.__mongooseCache = cache;

export const connectDB = async (): Promise<typeof mongoose> => {
  // 1 = connected, 2 = connecting
  if (cache.conn && (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2)) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(env.MONGODB_URI, {
        // Reasonable defaults for serverless: avoid holding stale sockets too long.
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      })
      .then((connection) => {
        console.info("MongoDB connected successfully");
        console.info({
          host: connection.connection.host,
          database: connection.connection.name,
          userCollection: connection.connection.collection("user").collectionName,
        });
        return connection;
      })
      .catch((error) => {
        cache.promise = null;
        console.error("MongoDB connection failed:", error);
        throw error;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
};