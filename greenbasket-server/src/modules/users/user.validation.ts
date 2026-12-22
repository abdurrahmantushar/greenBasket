
import { z } from "zod";

const userIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

const userRoleSchema = z.enum(["admin", "manager", "customer"]);

export const updateProfileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      image: z.string().url().optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one profile field is required",
    }),
});

export const getUsersSchema = z.object({
  query: z.object({
    search: z.string().trim().max(100).optional(),
    role: userRoleSchema.optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});

export const updateUserRoleSchema = z.object({
  params: z.object({
    id: userIdSchema,
  }),
  body: z
    .object({
      role: userRoleSchema,
    })
    .strict(),
});
