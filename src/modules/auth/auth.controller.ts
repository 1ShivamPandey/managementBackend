import crypto from "crypto";
import type { Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { User, type UserDocument } from "../user/user.model";
import { ApiError } from "../../utils/ApiError";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";

const signAccessToken = (user: UserDocument) =>
  jwt.sign(
    { role: user.role, email: user.email },
    env.JWT_SECRET,
    { subject: user._id.toString(), expiresIn: env.ACCESS_TOKEN_EXPIRES_IN } as jwt.SignOptions
  );

const signRefreshToken = (user: UserDocument) =>
  jwt.sign(
    { tokenVersion: Date.now() },
    env.JWT_REFRESH_SECRET,
    { subject: user._id.toString(), expiresIn: env.REFRESH_TOKEN_EXPIRES_IN } as jwt.SignOptions
  );

const sendAuthCookies = (res: Response, accessToken: string, refreshToken: string) => {
  const secure = env.NODE_ENV === "production";
  res.cookie("access_token", accessToken, {
    httpOnly: false,
    secure,
    sameSite: "lax"
  });
  res.cookie("refresh_token", refreshToken, {
    httpOnly: false,
    secure,
    sameSite: "lax"
  });
};

const userData = (user: UserDocument) => user.toJSON();

export const register = asyncHandler(async (req, res) => {
  const user = await User.create(req.body);
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  user.refreshTokens = [refreshToken];
  await user.save();
  sendAuthCookies(res, accessToken, refreshToken);

  res.status(201).json(
    new ApiResponse(201, "Registration successful", {
      user: userData(user),
      accessToken,
      refreshToken
    })
  );
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select("+password +refreshTokens");

  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (user.status !== "active") {
    throw new ApiError(401, "User is not active");
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  user.lastLogin = new Date();
  user.refreshTokens = [...(user.refreshTokens || []).slice(-4), refreshToken];
  await user.save();
  sendAuthCookies(res, accessToken, refreshToken);

  res.json(
    new ApiResponse(200, "Login successful", {
      user: userData(user),
      accessToken,
      refreshToken
    })
  );
});

export const logout = asyncHandler(async (req, res) => {
  try {
    const refreshToken = req.body.refreshToken || req.cookies?.refresh_token;

    if (req.user && refreshToken) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { refreshTokens: refreshToken } });
    }

    res.clearCookie("access_token");
    res.clearCookie("refresh_token");
    res.json(new ApiResponse(200, "Logout successful", {}));
  } catch (error: any) {
    console.error("Logout error details:", error);
    res.status(500).json(new ApiResponse(500, error.message || "Logout failed", { error: error.stack }));
  }
});

export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.body.refreshToken || req.cookies?.refresh_token;

  if (!refreshToken) {
    throw new ApiError(401, "Refresh token required");
  }

  const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as jwt.JwtPayload;
  const user = await User.findById(decoded.sub).select("+refreshTokens");

  if (!user || user.status !== "active" || !user.refreshTokens?.includes(refreshToken)) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const accessToken = signAccessToken(user);
  res.cookie("access_token", accessToken, {
    httpOnly: false,
    secure: env.NODE_ENV === "production",
    sameSite: "lax"
  });

  res.json(new ApiResponse(200, "Token refreshed", { accessToken }));
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user?._id);
  if (!user) throw new ApiError(404, "User not found");

  res.json(new ApiResponse(200, "Profile fetched", user));
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user?._id).select("+password");
  if (!user) throw new ApiError(404, "User not found");

  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new ApiError(400, "Current password is incorrect");
  }

  user.password = req.body.newPassword;
  await user.save();

  res.json(new ApiResponse(200, "Password changed successfully", {}));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select("+passwordResetToken +passwordResetExpires");

  if (!user) {
    res.json(new ApiResponse(200, "Password reset request accepted", {}));
    return;
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = crypto.createHash("sha256").update(rawToken).digest("hex");
  user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  res.json(new ApiResponse(200, "Password reset request accepted", { token: rawToken }));
});

export const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash("sha256").update(String(req.params.token)).digest("hex");
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() }
  }).select("+passwordResetToken +passwordResetExpires");

  if (!user) throw new ApiError(400, "Invalid or expired reset token");

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.json(new ApiResponse(200, "Password reset successful", {}));
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await User.findOne({ emailVerificationToken: req.params.token }).select("+emailVerificationToken");
  if (!user) throw new ApiError(400, "Invalid verification token");

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  await user.save();

  res.json(new ApiResponse(200, "Email verified successfully", {}));
});
