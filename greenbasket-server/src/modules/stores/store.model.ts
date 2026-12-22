import mongoose, { Schema } from "mongoose";

export interface IStore {
    name: string;
    slug: string;
    description?: string;
    logo?: string;
    address: string;
    phone: string;
    email?: string;
    managerId?: mongoose.Types.ObjectId;
    isActive: boolean;
}

const storeSchema = new Schema<IStore>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        logo: {
            type: String,
        },
        address: {
            type: String,
            required: true,
            trim: true,
        },
        phone: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            lowercase: true,
            trim: true,
        },
        managerId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    },
);

export const Store =
    mongoose.models.Store || mongoose.model<IStore>("Store", storeSchema);