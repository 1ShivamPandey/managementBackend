import { InventoryTransaction } from "../inventory/inventory.model";
import { Category } from "../category/category.model";
import { Product } from "../product/product.model";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";

const dateKey = (date: Date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });

const daysAgo = (days: number) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - (days - 1));
  return date;
};

export const stats = asyncHandler(async (_req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [totalProducts, totalCategories, lowStockProducts, stockValueAgg, todaysTransactions] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    Product.countDocuments({ $expr: { $lte: ["$quantity", "$reorderLevel"] }, status: "active" }),
    Product.aggregate([{ $group: { _id: null, value: { $sum: { $multiply: ["$quantity", "$purchasePrice"] } } } }]),
    InventoryTransaction.countDocuments({ createdAt: { $gte: startOfToday } })
  ]);

  res.json(
    new ApiResponse(200, "Fetched", {
      totalProducts,
      totalCategories,
      lowStockProducts,
      stockValue: stockValueAgg[0]?.value || 0,
      todaysTransactions
    })
  );
});

export const inventoryTrend = asyncHandler(async (req, res) => {
  const days = Number(req.query.days || 30);
  const start = daysAgo(days);
  const products = await Product.find({ createdAt: { $gte: start } }).select("createdAt").lean();
  const buckets = new Map<string, number>();

  for (let i = 0; i < days; i += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    buckets.set(dateKey(date), 0);
  }

  products.forEach((product) => {
    const key = dateKey(product.createdAt as Date);
    buckets.set(key, (buckets.get(key) || 0) + 1);
  });

  res.json(new ApiResponse(200, "Fetched", Array.from(buckets, ([name, value]) => ({ name, value }))));
});

export const categoryDistribution = asyncHandler(async (_req, res) => {
  const rows = await Product.aggregate([
    { $group: { _id: "$category", value: { $sum: 1 } } },
    { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "category" } },
    { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
    { $project: { _id: 0, name: { $ifNull: ["$category.name", "Uncategorized"] }, value: 1 } },
    { $sort: { value: -1 } }
  ]);

  res.json(new ApiResponse(200, "Fetched", rows));
});

export const stockMovement = asyncHandler(async (req, res) => {
  const days = Number(req.query.days || 30);
  const start = daysAgo(days);
  const transactions = await InventoryTransaction.find({ createdAt: { $gte: start } }).lean();
  const buckets = new Map<string, number>();

  for (let i = 0; i < days; i += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    buckets.set(dateKey(date), 0);
  }

  transactions.forEach((transaction) => {
    const key = dateKey(transaction.createdAt as Date);
    const movement = transaction.newStock - transaction.previousStock;
    buckets.set(key, (buckets.get(key) || 0) + movement);
  });

  res.json(new ApiResponse(200, "Fetched", Array.from(buckets, ([name, value]) => ({ name, value }))));
});

export const recentTransactions = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit || 5);
  const transactions = await InventoryTransaction.find()
    .populate([
      { path: "product", select: "name sku" },
      { path: "createdBy", select: "firstName lastName email role" }
    ])
    .sort({ createdAt: -1 })
    .limit(limit);

  res.json(new ApiResponse(200, "Fetched", transactions));
});
