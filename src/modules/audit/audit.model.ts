import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { cleanJson } from "../../utils/mongoose";

const auditLogSchema = new Schema(
  {
    action: { type: String, required: true, trim: true },
    entity: { type: String, required: true, trim: true },
    entityId: { type: Schema.Types.ObjectId },
    message: { type: String, required: true, trim: true },
    changes: { type: Schema.Types.Mixed },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true, versionKey: false, toJSON: { transform: cleanJson } }
);

export type AuditLog = InferSchemaType<typeof auditLogSchema>;
export const AuditLog = mongoose.model<AuditLog>("AuditLog", auditLogSchema);
