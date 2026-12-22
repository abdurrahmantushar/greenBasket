import { z } from "zod";

export const createStoreSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    location: z.string().min(1),
  }),
});

export const updateStoreSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    name: z.string().min(1).optional(),
    location: z.string().min(1).optional(),
  }),
});
