import { z } from "zod";

export const updateProfileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(60).optional(),
      image: z.string().url().optional(),
    })
    .refine(
      (data) => data.name !== undefined || data.image !== undefined,
      {
        message: "At least one profile field is required",
      },
    ),
});