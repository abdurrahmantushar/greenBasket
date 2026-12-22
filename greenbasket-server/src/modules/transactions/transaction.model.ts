import { model, Schema, type InferSchemaType } from "mongoose";

const transactionSchema = new Schema({}, { timestamps: true });

export type Transaction = InferSchemaType<typeof transactionSchema>;

export const TransactionModel = model("Transaction", transactionSchema);
