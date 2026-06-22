import { Category } from "./category.model";
import { ApiError } from "../../utils/ApiError";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { getPagination, paginationMeta } from "../../utils/pagination";
import { textRegex } from "../../utils/search";

export const listCategories = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const search = String(req.query.search || "");
  const status = req.query.status ? String(req.query.status) : null;

  const filter: Record<string, any> = {};
  if (search) filter.name = textRegex(search);
  if (status) filter.status = status;

  const [categories, total] = await Promise.all([
    Category.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Category.countDocuments(filter)
  ]);

  res.json(new ApiResponse(200, "Fetched", categories, paginationMeta(total, page, limit)));
});

export const searchCategories = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const q = String(req.query.q || "");
  const filter = q ? { name: textRegex(q) } : {};

  const [categories, total] = await Promise.all([
    Category.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Category.countDocuments(filter)
  ]);

  res.json(new ApiResponse(200, "Fetched", categories, paginationMeta(total, page, limit)));
});

export const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, "Category not found");

  res.json(new ApiResponse(200, "Fetched", category));
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create({ ...req.body, createdBy: req.user?._id });
  res.status(201).json(new ApiResponse(201, "Category created", category));
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) throw new ApiError(404, "Category not found");

  res.json(new ApiResponse(200, "Category updated", category));
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, "Category not found");

  res.json(new ApiResponse(200, "Category deleted", {}));
});
