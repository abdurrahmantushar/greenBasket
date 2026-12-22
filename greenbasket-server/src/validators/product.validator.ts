import { z } from "zod";

const productFields = z.object({
  name: z.string().min(1),
  price: z.number().positive(),
  stock: z.number().int().nonnegative(),
  storeId: z.string().min(1),
});

export const createProductSchema = z.object({
  body: productFields,
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: productFields.partial(),
});
