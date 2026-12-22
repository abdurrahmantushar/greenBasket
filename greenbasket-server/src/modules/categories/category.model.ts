import { model, Schema, type InferSchemaType } from "mongoose";

const categorySchema = new Schema({}, { timestamps: true });

export type Category = InferSchemaType<typeof categorySchema>;

export const CategoryModel = model("Category", categorySchema);
