import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { RECORD_STATUSES } from "../../utils/constants";
import { cleanJson } from "../../utils/mongoose";

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, unique: true, index: true },
    description: { type: String, default: "", trim: true },
    status: { type: String, enum: RECORD_STATUSES, default: "active" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true, versionKey: false, toJSON: { transform: cleanJson } }
);

export type Category = InferSchemaType<typeof categorySchema>;
export const Category = mongoose.model<Category>("Category", categorySchema);
