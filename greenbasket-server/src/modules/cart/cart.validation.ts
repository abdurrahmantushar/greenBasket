import { z } from "zod";

const productId = z.string().regex(/^[a-f\d]{24}$/i);

export const addToCartSchema = z.object({
  body: z.object({
    productId,
    quantity: z.number().int().min(1).max(100).default(1),
  }),
});

export const updateCartItemSchema = z.object({
  params: z.object({
    productId,
  }),
  body: z.object({
    quantity: z.number().int().min(1).max(100),
  }),
});

export const removeCartItemSchema = z.object({
  params: z.object({
    productId,
  }),
});