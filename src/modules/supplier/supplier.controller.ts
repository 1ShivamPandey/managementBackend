import { Supplier } from "./supplier.model";
import { ApiError } from "../../utils/ApiError";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { getPagination, paginationMeta } from "../../utils/pagination";
import { textRegex } from "../../utils/search";

const supplierFilter = (search: string) =>
  search
    ? {
        $or: [
          { name: textRegex(search) },
          { email: textRegex(search) },
          { phone: textRegex(search) },
          { gstNumber: textRegex(search) }
        ]
      }
    : {};

export const listSuppliers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = supplierFilter(String(req.query.search || ""));

  const [suppliers, total] = await Promise.all([
    Supplier.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Supplier.countDocuments(filter)
  ]);

  res.json(new ApiResponse(200, "Fetched", suppliers, paginationMeta(total, page, limit)));
});

export const searchSuppliers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = supplierFilter(String(req.query.q || ""));

  const [suppliers, total] = await Promise.all([
    Supplier.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Supplier.countDocuments(filter)
  ]);

  res.json(new ApiResponse(200, "Fetched", suppliers, paginationMeta(total, page, limit)));
});

export const getSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findById(req.params.id);
  if (!supplier) throw new ApiError(404, "Supplier not found");

  res.json(new ApiResponse(200, "Fetched", supplier));
});

export const createSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.create(req.body);
  res.status(201).json(new ApiResponse(201, "Supplier created", supplier));
});

export const updateSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!supplier) throw new ApiError(404, "Supplier not found");

  res.json(new ApiResponse(200, "Supplier updated", supplier));
});

export const deleteSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findByIdAndDelete(req.params.id);
  if (!supplier) throw new ApiError(404, "Supplier not found");

  res.json(new ApiResponse(200, "Supplier deleted", {}));
});
