import { model, Schema, type InferSchemaType } from "mongoose";

const productSchema = new Schema({}, { timestamps: true });

export type Product = InferSchemaType<typeof productSchema>;

export const ProductModel = model("Product", productSchema);
