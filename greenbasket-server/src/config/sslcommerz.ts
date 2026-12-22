import SSLCommerz from "sslcommerz-lts";

import { env } from "./env.js";

export const sslcommerz = new SSLCommerz(
  env.SSLCOMMERZ_STORE_ID,
  env.SSLCOMMERZ_STORE_PASSWORD,
  env.SSLCOMMERZ_IS_LIVE === "true",
);
