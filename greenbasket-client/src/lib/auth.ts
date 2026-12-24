
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB_NAME;
const authURL = process.env.BETTER_AUTH_URL;

if (!mongoUri) {
  throw new Error("MONGODB_URI is not configured");
}

if (!databaseName) {
  throw new Error("MONGODB_DB_NAME is not configured");
}

if (!authURL) {
  throw new Error("BETTER_AUTH_URL is not configured");
}

const client = new MongoClient(mongoUri);
const db = client.db(databaseName);

export const auth = betterAuth({
  database: mongodbAdapter(db),

  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: authURL,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  socialProviders: {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  },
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
    authURL,
  ],
});
