import mongoose, { Schema } from "mongoose";

export interface IUser {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    role: "admin" | "manager" | "customer";
    image?: string;
    [key: string]: unknown;
}

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
        },
        email: {
            type: String,
        },
        role: {
            type: String,
            enum: ["admin", "manager", "customer"],
        },
        image: {
            type: String,
        },
    },
    {
        strict: false,
        versionKey: false,
        collection: "user",
    },
);

export const User =
    mongoose.models.User || mongoose.model<IUser>("User", userSchema);