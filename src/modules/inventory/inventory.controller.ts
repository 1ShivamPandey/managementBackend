import { Types } from "mongoose";
import { InventoryTransaction } from "./inventory.model";
import { Product } from "../product/product.model";
import { AuditLog } from "../audit/audit.model";
import { ApiError } from "../../utils/ApiError";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { getPagination, paginationMeta } from "../../utils/pagination";
import { textRegex } from "../../utils/search";

const populateTransaction = [
  { path: "product", select: "name sku quantity reorderLevel" },
  { path: "createdBy", select: "firstName lastName email role" }
];

const transactionFilter = (search: string) =>
  search
    ? {
        $or: [{ transactionType: textRegex(search) }, { remarks: textRegex(search) }]
      }
    : {};

export const listTransactions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = transactionFilter(String(req.query.search || ""));

  const [transactions, total] = await Promise.all([
    InventoryTransaction.find(filter).populate(populateTransaction).sort({ createdAt: -1 }).skip(skip).limit(limit),
    InventoryTransaction.countDocuments(filter)
  ]);

  res.json(new ApiResponse(200, "Fetched", transactions, paginationMeta(total, page, limit)));
});

export const getTransaction = asyncHandler(async (req, res) => {
  const transaction = await InventoryTransaction.findById(req.params.id).populate(populateTransaction);
  if (!transaction) throw new ApiError(404, "Transaction not found");

  res.json(new ApiResponse(200, "Fetched", transaction));
});

export const createTransaction = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.body.product);
  if (!product) throw new ApiError(404, "Product not found");

  const previousStock = product.quantity;
  const quantity = Number(req.body.quantity);
  let newStock = previousStock;

  if (req.body.transactionType === "STOCK_IN" || req.body.transactionType === "RETURN") {
    if (quantity <= 0) throw new ApiError(400, "Quantity must be greater than zero");
    newStock = previousStock + quantity;
  }

  if (req.body.transactionType === "STOCK_OUT") {
    if (quantity <= 0) throw new ApiError(400, "Quantity must be greater than zero");
    newStock = previousStock - quantity;
  }

  if (req.body.transactionType === "ADJUSTMENT") {
    if (quantity < 0) throw new ApiError(400, "Adjustment quantity cannot be negative");
    newStock = quantity;
  }

  if (newStock < 0) throw new ApiError(400, "Insufficient stock");

  product.quantity = newStock;
  await product.save();

  const transaction = await InventoryTransaction.create({
    product: product._id,
    quantity,
    previousStock,
    newStock,
    transactionType: req.body.transactionType,
    remarks: req.body.remarks,
    createdBy: req.user?._id
  });

  await AuditLog.create({
    action: "CREATE",
    entity: "InventoryTransaction",
    entityId: transaction._id,
    message: `${req.body.transactionType} for ${product.name}`,
    changes: { product: product._id, previousStock, newStock, quantity },
    createdBy: req.user?._id
  });

  await transaction.populate(populateTransaction);
  res.status(201).json(new ApiResponse(201, "Transaction created", transaction));
});

export const listAuditLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const [logs, total] = await Promise.all([
    AuditLog.find().populate({ path: "createdBy", select: "firstName lastName email role" }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    AuditLog.countDocuments()
  ]);

  res.json(new ApiResponse(200, "Fetched", logs, paginationMeta(total, page, limit)));
});

export const getAuditLog = asyncHandler(async (req, res) => {
  const log = await AuditLog.findById(req.params.id).populate({ path: "createdBy", select: "firstName lastName email role" });
  if (!log) throw new ApiError(404, "Audit log not found");

  res.json(new ApiResponse(200, "Fetched", log));
});

export const lowStock = asyncHandler(async (_req, res) => {
  const products = await Product.find({ $expr: { $lte: ["$quantity", "$reorderLevel"] }, status: "active" })
    .populate([
      { path: "category", select: "name status" },
      { path: "supplier", select: "name email phone" }
    ])
    .sort({ quantity: 1 });

  res.json(new ApiResponse(200, "Fetched", products));
});

export const objectId = (id: string) => new Types.ObjectId(id);
