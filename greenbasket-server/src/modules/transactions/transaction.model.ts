
import mongoose, { Schema, type InferSchemaType } from "mongoose";

export type TransactionStatus =
  | "initiated"
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "expired";

const transactionSchema = new Schema(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    gateway: {
      type: String,
      enum: ["sslcommerz"],
      default: "sslcommerz",
      required: true,
    },
    tranId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    sessionKey: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    valId: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "BDT",
      required: true,
    },
    storeAmount: {
      type: Number,
      min: 0,
    },
    status: {
      type: String,
      enum: [
        "initiated",
        "pending",
        "paid",
        "failed",
        "cancelled",
        "expired",
      ],
      default: "initiated",
      required: true,
    },
    bankTranId: {
      type: String,
      trim: true,
    },
    cardType: String,
    cardBrand: String,
    cardIssuer: String,
    cardIssuerCountry: String,
    riskLevel: {
      type: Number,
      min: 0,
      max: 1,
    },
    riskTitle: String,
    failureReason: {
      type: String,
      maxlength: 500,
    },
    validatedAt: Date,
    paidAt: Date,
  },
  { timestamps: true },
);

transactionSchema.index(
  { tranId: 1 },
  { unique: true, sparse: true },
);

transactionSchema.index(
  { sessionKey: 1 },
  { unique: true, sparse: true },
);

transactionSchema.index(
  { valId: 1 },
  { unique: true, sparse: true },
);

transactionSchema.index({ orderId: 1, createdAt: -1 });
transactionSchema.index({ userId: 1, createdAt: -1 });

export type Transaction = InferSchemaType<typeof transactionSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const TransactionModel =
  mongoose.models.Transaction ||
  mongoose.model("Transaction", transactionSchema);
