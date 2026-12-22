import jwt from "jsonwebtoken";

import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";

type BetterAuthUser = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "manager" | "customer";
};

type BetterAuthSessionResponse = {
  user?: BetterAuthUser;
  session?: {
    id: string;
  };
};

export const authService = {
  async createAccessToken(cookie: string) {
    const response = await fetch(
      `${env.CLIENT_URL}/api/auth/get-session`,
      {
        method: "GET",
        headers: {
          cookie,
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new ApiError(401, "Invalid or expired session");
    }

    const session =
      (await response.json()) as BetterAuthSessionResponse;

    if (!session.user?.id || !session.user.email || !session.user.role) {
      throw new ApiError(401, "Unable to verify user session");
    }

    const { id, email, name, role } = session.user;

    if (!["admin", "manager", "customer"].includes(role)) {
      throw new ApiError(403, "Invalid user role");
    }

    const accessToken = jwt.sign(
      {
        id,
        email,
        name,
        role,
      },
      env.JWT_SECRET,
      {
        expiresIn: "15m",
      },
    );

    return {
      accessToken,
      user: {
        id,
        email,
        name,
        role,
      },
    };
  },
};