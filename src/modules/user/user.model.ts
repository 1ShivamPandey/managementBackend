import bcrypt from "bcrypt";
import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import { ROLES, USER_STATUSES } from "../../utils/constants";
import { cleanJson } from "../../utils/mongoose";

const userSchema = new Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ROLES, default: "staff" },
    status: { type: String, enum: USER_STATUSES, default: "active" },
    avatar: { type: String, default: "" },
    lastLogin: { type: Date },
    refreshTokens: { type: [String], select: false, default: [] },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    emailVerificationToken: { type: String, select: false },
    emailVerified: { type: Boolean, default: true }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: (_doc, ret) => {
        const record = cleanJson(_doc, ret as Record<string, unknown>);
        delete record.password;
        delete record.refreshTokens;
        delete record.passwordResetToken;
        delete record.passwordResetExpires;
        delete record.emailVerificationToken;
        return ret;
      }
    }
  }
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

export type UserDocument = HydratedDocument<InferSchemaType<typeof userSchema>> & {
  comparePassword(candidate: string): Promise<boolean>;
};

export const User = mongoose.model<UserDocument>("User", userSchema);
