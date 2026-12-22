import { z } from "zod";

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
  body: z.object(storeFields),
});

export const updateStoreSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i),
  }),
  body: z
    .object({
      ...storeFields,
      isActive: z.boolean().optional(),
    })
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required",
    }),
});

export const assignManagerSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i),
  }),
  body: z.object({
    managerId: z.string().regex(/^[a-f\d]{24}$/i),
  }),
});