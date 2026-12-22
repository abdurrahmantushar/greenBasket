
import { z } from "zod";

const storeIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

const storeFields = {
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(500).optional(),
  logo: z.string().url().optional(),
  address: z.string().trim().min(5).max(300),
  phone: z.string().trim().min(7).max(20),
  email: z.string().email().optional(),
};

export const createStoreSchema = z.object({
  body: z.object(storeFields).strict(),
});

export const updateStoreSchema = z.object({
  params: z.object({
    id: storeIdSchema,
  }),
  body: z
    .object({
      ...storeFields,
      isActive: z.boolean().optional(),
    })
    .partial()
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required",
    }),
});

export const assignManagerSchema = z.object({
  params: z.object({
    id: storeIdSchema,
  }),
  body: z.object({
    managerId: storeIdSchema,
  }),
});

export const rejectStoreSchema = z.object({
  params: z.object({
    id: storeIdSchema,
  }),
  body: z.object({
    reason: z.string().trim().min(5).max(500),
  }),
});
