
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const encoder = new TextEncoder();

const base64UrlEncode = (value: string) => {
  const bytes = encoder.encode(value);
  let binary = "";

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
};

const createToken = async (payload: Record<string, unknown>) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const header = base64UrlEncode(
    JSON.stringify({ alg: "HS256", typ: "JWT" }),
  );

  const body = base64UrlEncode(JSON.stringify(payload));
  const unsignedToken = `${header}.${body}`;

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(unsignedToken),
  );

  const signatureBase64 = btoa(
    String.fromCharCode(...new Uint8Array(signature)),
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  return `${unsignedToken}.${signatureBase64}`;
};

export async function GET(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
      query: {
        disableCookieCache: true,
      },
    });

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        {
          status: 401,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    const user = session.user;
    const allowedRoles = ["customer", "manager", "admin"] as const;

    const role = user.role ?? "customer";

    if (!allowedRoles.includes(role as (typeof allowedRoles)[number])) {
      return NextResponse.json(
        { success: false, message: "Invalid user role" },
        {
          status: 403,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    const now = Math.floor(Date.now() / 1000);
    const expiresIn = 15 * 60;

    const token = await createToken({
      id: user.id,
      role,
      iat: now,
      exp: now + expiresIn,
    });

    return NextResponse.json(
      {
        success: true,
        token,
        expiresIn,
      },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to generate access token" },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
