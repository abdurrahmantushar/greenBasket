
import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

const deliveryAddressSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(20),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().max(15).optional(),
});

export const createOrderSchema = z.object({
  body: z.object({
    deliveryAddress: deliveryAddressSchema,
    paymentMethod: z.enum(["cod", "sslcommerz"]),
    note: z.string().trim().max(500).optional(),
  }),
});

export const orderIdSchema = z.object({
  params: z.object({
    id: objectId,
  }),
});

export const updateOrderStatusSchema = z.object({
  params: z.object({
    id: objectId,
  }),
  body: z.object({
    orderStatus: z.enum([
      "confirmed",
      "processing",
      "ready_for_delivery",
      "out_for_delivery",
      "delivered",
    ]),
  }),
});

export const orderQuerySchema = z.object({
  query: z.object({
    status: z
      .enum([
        "pending",
        "confirmed",
        "processing",
        "ready_for_delivery",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ])
      .optional(),
    page: z.string().regex(/^[1-9]\d*$/).transform(Number).optional(),
    limit: z.string().regex(/^[1-9]\d*$/).transform(Number).optional(),
  }).refine(
    (data) => data.limit === undefined || data.limit <= 50,
    { message: "Limit cannot exceed 50" },
  ),
});
