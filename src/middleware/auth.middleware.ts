import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "../modules/user/user.model";
import { ApiError } from "../utils/ApiError";
import type { Role } from "../utils/constants";

type JwtPayload = {
  sub: string;
  role: Express.User["role"];
  email: string;
};

export const authenticate = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

    if (!token) {
      throw new ApiError(401, "Authentication required");
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    const user = await User.findById(decoded.sub).select("_id role email status").lean();

    if (!user || user.status !== "active") {
      throw new ApiError(401, "User is not active");
    }

    req.user = {
      _id: user._id.toString(),
      role: user.role as Role,
      email: String(user.email)
    };

    next();
  } catch (error) {
    next(error instanceof ApiError ? error : new ApiError(401, "Invalid or expired token"));
  }
};
