
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB_NAME;

if (!mongoUri) {
  throw new Error("MONGODB_URI is not configured");
}

if (!databaseName) {
  throw new Error("MONGODB_DB_NAME is not configured");
}

const client = new MongoClient(mongoUri);
const db = client.db(databaseName);


export const auth = betterAuth({
  database: mongodbAdapter(db),

  secret: process.env.BETTER_AUTH_SECRET,

  baseURL: process.env.BETTER_AUTH_URL,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },


user: {
  additionalFields: {
    role: {
      type: ["customer", "manager", "admin"],
      required: false,
      defaultValue: "customer",
      input: false,
    },
    requestedRole: {
      type: ["customer", "manager"],
      required: false,
      defaultValue: "customer",
      input: true,
    },
    managerStatus: {
      type: ["not_applicable", "pending", "approved", "rejected"],
      required: false,
      defaultValue: "not_applicable",
      input: false,
    },
  },
},


  trustedOrigins: [
    "http://localhost:3000",
  ],
});
