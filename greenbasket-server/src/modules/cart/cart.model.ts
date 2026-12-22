import { model, Schema, type InferSchemaType } from "mongoose";

const cartSchema = new Schema({}, { timestamps: true });

export type Cart = InferSchemaType<typeof cartSchema>;

export const CartModel = model("Cart", cartSchema);
