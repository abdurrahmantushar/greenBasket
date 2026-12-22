import { z } from "zod";

const categoryFields = {
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(500).optional(),
  image: z.string().url().optional(),
};

export const createCategorySchema = z.object({
  body: z.object(categoryFields),
});

export const updateCategorySchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i),
  }),
  body: z
    .object({
      ...categoryFields,
      isActive: z.boolean().optional(),
    })
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one category field is required",
    }),
});

export const categoryIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i),
  }),
});

export const categoryQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().max(80).optional(),
  }),
});