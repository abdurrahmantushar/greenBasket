import { z } from "zod";

const productFields = {
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(10).max(2000),
  categoryId: z.string().regex(/^[a-f\d]{24}$/i),
  storeId: z.string().regex(/^[a-f\d]{24}$/i),
  price: z.number().positive(),
  discount: z.number().min(0).max(100).default(0),
  images: z.array(z.string().url()).max(8).default([]),
  stock: z.number().int().min(0),
  unit: z.string().trim().min(1).max(30),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
};

export const createProductSchema = z.object({
  body: z.object(productFields),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i),
  }),
  body: z
    .object(productFields)
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one product field is required",
    }),
});

export const productIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i),
  }),
});
const priceQuery = z
  .string()
  .regex(/^\d+(\.\d+)?$/)
  .transform(Number);

const positiveIntegerQuery = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number);

export const productQuerySchema = z.object({
  query: z
    .object({
      search: z.string().trim().max(120).optional(),
      categoryId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
      storeId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
      minPrice: priceQuery.optional(),
      maxPrice: priceQuery.optional(),
      page: positiveIntegerQuery.optional(),
      limit: positiveIntegerQuery.optional(),
      sort: z
        .enum(["newest", "oldest", "priceLow", "priceHigh", "name"])
        .optional(),
    })
    .refine(
      (data) =>
        data.minPrice === undefined ||
        data.maxPrice === undefined ||
        data.minPrice <= data.maxPrice,
      {
        message: "Minimum price cannot exceed maximum price",
      },
    )
    .refine(
      (data) => data.limit === undefined || data.limit <= 50,
      {
        message: "Limit cannot exceed 50",
      },
    ),
});