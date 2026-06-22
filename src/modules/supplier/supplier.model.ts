import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { cleanJson } from "../../utils/mongoose";

const supplierSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    gstNumber: { type: String, default: "", trim: true }
  },
  { timestamps: true, versionKey: false, toJSON: { transform: cleanJson } }
);

export type Supplier = InferSchemaType<typeof supplierSchema>;
export const Supplier = mongoose.model<Supplier>("Supplier", supplierSchema);
