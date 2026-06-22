import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { TRANSACTION_TYPES } from "../../utils/constants";
import { cleanJson } from "../../utils/mongoose";

const inventoryTransactionSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    quantity: { type: Number, required: true },
    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },
    transactionType: { type: String, enum: TRANSACTION_TYPES, required: true },
    remarks: { type: String, default: "", trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true, versionKey: false, toJSON: { transform: cleanJson } }
);

export type InventoryTransaction = InferSchemaType<typeof inventoryTransactionSchema>;
export const InventoryTransaction = mongoose.model<InventoryTransaction>(
  "InventoryTransaction",
  inventoryTransactionSchema
);
