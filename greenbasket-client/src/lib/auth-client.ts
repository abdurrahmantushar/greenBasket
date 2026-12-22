
import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL:
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    "http://localhost:3000",

  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: ["customer", "manager", "admin"],
        },
        requestedRole: {
          type: ["customer", "manager"],
        },
        managerStatus: {
          type: ["not_applicable", "pending", "approved", "rejected"],
        },
      },
    }),
  ],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;
