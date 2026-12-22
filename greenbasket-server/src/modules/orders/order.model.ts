import { model, Schema, type InferSchemaType } from "mongoose";

const orderSchema = new Schema({}, { timestamps: true });

export type Order = InferSchemaType<typeof orderSchema>;

export const OrderModel = model("Order", orderSchema);
