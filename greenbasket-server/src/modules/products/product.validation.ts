
import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

const numberField = (schema: z.ZodNumber) =>
  z.preprocess(
    (value) => (typeof value === "string" ? Number(value) : value),
    schema,
  );

const booleanField = z.preprocess((value) => {
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
}, z.boolean());

const productFields = {
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(10).max(2000),
  categoryId: objectId,
  storeId: objectId.optional(),
  price: numberField(z.number().positive()),
  discount: numberField(z.number().min(0).max(100)).default(0),
  stock: numberField(z.number().int().min(0)),
  unit: z.string().trim().min(1).max(30),
  isAvailable: booleanField.default(true),
  isFeatured: booleanField.default(false),
};

export const createProductSchema = z.object({
  body: z.object(productFields),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: objectId,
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
    id: objectId,
  }),
});

const priceQuery = z.string().regex(/^\d+(?:\.\d+)?$/).transform(Number);

const positiveIntegerQuery = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number);


export const productQuerySchema = z.object({
  query: z
    .object({
      search: z.string().trim().max(120).optional(),
      categoryId: objectId.optional(),
      storeId: objectId.optional(),
      minPrice: priceQuery.optional(),
      maxPrice: priceQuery.optional(),
      page: positiveIntegerQuery.optional(),
      limit: positiveIntegerQuery.optional(),
      sort: z
        .enum(["newest", "oldest", "priceLow", "priceHigh", "name"])
        .optional(),
      discountOnly: booleanField.optional(),
      isFeatured: booleanField.optional(),
      inStock: booleanField.optional(),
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

