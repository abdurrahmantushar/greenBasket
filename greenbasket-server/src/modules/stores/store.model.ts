
import mongoose, { Schema } from "mongoose";

export type StoreApprovalStatus =
    | "pending"
    | "approved"
    | "rejected"
    | "suspended";

export interface IStore {
    name: string;
    slug: string;
    description?: string;
    logo?: string;
    address: string;
    phone: string;
    email?: string;
    managerId?: mongoose.Types.ObjectId | null;
    approvalStatus: StoreApprovalStatus;
    rejectionReason?: string;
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
        approvalStatus: {
            type: String,
            enum: ["pending", "approved", "rejected", "suspended"],
            default: "pending",
        },
        rejectionReason: {
            type: String,
            trim: true,
            default: "",
        },
        isActive: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    },
);

storeSchema.index({ managerId: 1, approvalStatus: 1 });
storeSchema.index({ approvalStatus: 1, isActive: 1 });

export const Store =
    mongoose.models.Store || mongoose.model<IStore>("Store", storeSchema);
