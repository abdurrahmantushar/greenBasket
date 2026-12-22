import jwt from "jsonwebtoken";

import { env } from "../config/env.js";

type TokenPayload = string | Buffer | object;

export function generateToken(payload: TokenPayload): string {
  const options: jwt.SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
}
