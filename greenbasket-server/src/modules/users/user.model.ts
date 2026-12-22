import { model, Schema, type InferSchemaType } from "mongoose";

const userSchema = new Schema({}, { timestamps: true });

export type User = InferSchemaType<typeof userSchema>;

export const UserModel = model("User", userSchema);
