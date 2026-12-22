import { model, Schema, type InferSchemaType } from "mongoose";

const storeSchema = new Schema({}, { timestamps: true });

export type Store = InferSchemaType<typeof storeSchema>;

export const StoreModel = model("Store", storeSchema);
