import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { RECORD_STATUSES } from "../../utils/constants";
import { cleanJson } from "../../utils/mongoose";

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    sku: { type: String, required: true, unique: true, trim: true, index: true },
    barcode: { type: String, default: "", trim: true, index: true },
    description: { type: String, default: "", trim: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    purchasePrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, default: 0, min: 0 },
    reorderLevel: { type: Number, default: 0, min: 0 },
    supplier: { type: Schema.Types.ObjectId, ref: "Supplier", required: true },
    image: { type: String, default: "" },
    status: { type: String, enum: RECORD_STATUSES, default: "active" }
  },
  { timestamps: true, versionKey: false, toJSON: { transform: cleanJson } }
);

export type Product = InferSchemaType<typeof productSchema>;
export const Product = mongoose.model<Product>("Product", productSchema);
