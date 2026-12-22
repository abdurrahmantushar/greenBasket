
import mongoose, { Schema } from "mongoose";

export interface IUser {
    _id: string;
    name: string;
    email: string;
    role: "admin" | "manager" | "customer";
    image?: string;
    [key: string]: unknown;
}

const userSchema = new Schema<IUser>(
    {
        _id: {
            type: String,
        },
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
