import { model, Schema, type InferSchemaType } from "mongoose";

const paymentSchema = new Schema({}, { timestamps: true });

export type Payment = InferSchemaType<typeof paymentSchema>;

export const PaymentModel = model("Payment", paymentSchema);
