import { User } from "./user.model";
import { ApiError } from "../../utils/ApiError";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { getPagination, paginationMeta } from "../../utils/pagination";
import { textRegex } from "../../utils/search";

const userFilter = (search: string) =>
  search
    ? {
        $or: [
          { firstName: textRegex(search) },
          { lastName: textRegex(search) },
          { email: textRegex(search) },
          { role: textRegex(search) }
        ]
      }
    : {};

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = userFilter(String(req.query.search || ""));

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter)
  ]);

  res.json(new ApiResponse(200, "Fetched", users, paginationMeta(total, page, limit)));
});

export const searchUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = userFilter(String(req.query.q || ""));

  const [users, total] = await Promise.all([
    User.find(filter).sort({ firstName: 1, lastName: 1 }).skip(skip).limit(limit),
    User.countDocuments(filter)
  ]);

  res.json(new ApiResponse(200, "Fetched", users, paginationMeta(total, page, limit)));
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "User not found");

  res.json(new ApiResponse(200, "Fetched", user));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (req.user?.role !== "admin") {
    delete updates.role;
    delete updates.status;
  }

  const user = await User.findByIdAndUpdate(req.user?._id, updates, { new: true, runValidators: true });
  if (!user) throw new ApiError(404, "User not found");

  res.json(new ApiResponse(200, "Profile updated", user));
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Avatar file is required");

  const avatar = `/uploads/avatars/${req.file.filename}`;
  const user = await User.findByIdAndUpdate(req.user?._id, { avatar }, { new: true, runValidators: true });
  if (!user) throw new ApiError(404, "User not found");

  res.json(new ApiResponse(200, "Avatar uploaded", user));
});
