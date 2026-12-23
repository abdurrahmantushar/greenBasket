
import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

const addressFields = {
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(20),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(80),
  area: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(3).max(15),
  label: z.enum(["home", "office", "other"]).default("home"),
};

export const createAddressSchema = z.object({
  body: z.object(addressFields),
});

export const updateAddressSchema = z.object({
  params: z.object({
    id: objectId,
  }),
  body: z
    .object(addressFields)
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one address field is required",
    }),
});

export const addressIdSchema = z.object({
  params: z.object({
    id: objectId,
  }),
});
