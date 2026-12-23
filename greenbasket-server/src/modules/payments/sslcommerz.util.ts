import { randomBytes } from "node:crypto";

import { env } from "../../config/env.js";

type SslcommerzInitPayload = {
  total_amount: number;
  currency: "BDT";
  tran_id: string;
  success_url: string;
  fail_url: string;
  cancel_url: string;
  ipn_url: string;
  product_name: string;
  product_category: string;
  product_profile: "general";
  cus_name: string;
  cus_email: string;
  cus_add1: string;
  cus_city: string;
  cus_country: string;
  cus_phone: string;
  shipping_method: "NO";
  num_of_item: number;
  value_a?: string;
  value_b?: string;
};

export type SslcommerzInitResponse = {
  status?: string;
  failedreason?: string;
  sessionkey?: string;
  GatewayPageURL?: string;
};

export type SslcommerzValidationResponse = {
  status?: string;
  tran_id?: string;
  val_id?: string;
  amount?: string | number;
  store_amount?: string | number;
  currency?: string;
  bank_tran_id?: string;
  card_type?: string;
  card_brand?: string;
  card_issuer?: string;
  card_issuer_country?: string;
  risk_level?: string | number;
  risk_title?: string;
  value_a?: string;
  value_b?: string;
  value_c?: string;
  value_d?: string;
};

const getBaseUrl = () =>
  env.SSLCOMMERZ_IS_LIVE === "true"
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";

export const generateTransactionId = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = randomBytes(6).toString("hex").toUpperCase();
  return `GB${timestamp}${random}`.slice(0, 30);
};

export const getSslcommerzCredentials = () => {
  const storeId = env.SSLCOMMERZ_STORE_ID.trim();
  const storePassword = env.SSLCOMMERZ_STORE_PASSWORD.trim();

  if (!storeId || !storePassword) {
    throw new Error("SSLCommerz credentials are not configured");
  }

  return { storeId, storePassword };
};

export const initiateSslcommerzPayment = async (
  payload: SslcommerzInitPayload,
): Promise<SslcommerzInitResponse> => {
  const { storeId, storePassword } = getSslcommerzCredentials();

  const body = new URLSearchParams();
  body.set("store_id", storeId);
  body.set("store_passwd", storePassword);
  body.set("total_amount", payload.total_amount.toFixed(2));
  body.set("currency", payload.currency);
  body.set("tran_id", payload.tran_id);
  body.set("success_url", payload.success_url);
  body.set("fail_url", payload.fail_url);
  body.set("cancel_url", payload.cancel_url);
  body.set("ipn_url", payload.ipn_url);
  body.set("product_name", payload.product_name);
  body.set("product_category", payload.product_category);
  body.set("product_profile", payload.product_profile);
  body.set("cus_name", payload.cus_name);
  body.set("cus_email", payload.cus_email);
  body.set("cus_add1", payload.cus_add1);
  body.set("cus_city", payload.cus_city);
  body.set("cus_country", payload.cus_country);
  body.set("cus_phone", payload.cus_phone);
  body.set("shipping_method", payload.shipping_method);
  body.set("num_of_item", String(payload.num_of_item));
  if (payload.value_a) body.set("value_a", payload.value_a);
  if (payload.value_b) body.set("value_b", payload.value_b);

  const response = await fetch(`${getBaseUrl()}/gwprocess/v4/api.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    throw new Error("Failed to connect to SSLCommerz");
  }

  return (await response.json()) as SslcommerzInitResponse;
};

export const validateSslcommerzPayment = async (
  valId: string,
): Promise<SslcommerzValidationResponse> => {
  const { storeId, storePassword } = getSslcommerzCredentials();

  const url = new URL(`${getBaseUrl()}/validator/api/validationserverAPI.php`);
  url.searchParams.set("val_id", valId);
  url.searchParams.set("store_id", storeId);
  url.searchParams.set("store_passwd", storePassword);
  url.searchParams.set("format", "json");

  const response = await fetch(url.toString(), {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error("Failed to validate payment with SSLCommerz");
  }

  return (await response.json()) as SslcommerzValidationResponse;
};

export const toMoney = (value: unknown): number => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : NaN;
  }
  return NaN;
};

export const amountsMatch = (a: number, b: number): boolean =>
  Math.abs(a - b) < 0.01;
