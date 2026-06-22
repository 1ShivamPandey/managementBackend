import fs from "fs/promises";
import path from "path";
import { Product } from "./product.model";
import { Category } from "../category/category.model";
import { Supplier } from "../supplier/supplier.model";
import { ApiError } from "../../utils/ApiError";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { getPagination, paginationMeta } from "../../utils/pagination";
import { textRegex } from "../../utils/search";

const populateProduct = [
  { path: "category", select: "name status" },
  { path: "supplier", select: "name email phone" }
];

const productFilter = (search: string) =>
  search
    ? {
        $or: [
          { name: textRegex(search) },
          { sku: textRegex(search) },
          { barcode: textRegex(search) },
          { description: textRegex(search) }
        ]
      }
    : {};

const ensureRefs = async (category: string, supplier: string) => {
  const [categoryExists, supplierExists] = await Promise.all([
    Category.exists({ _id: category }),
    Supplier.exists({ _id: supplier })
  ]);

  if (!categoryExists) throw new ApiError(400, "Category not found", [{ field: "category", message: "Category not found" }]);
  if (!supplierExists) throw new ApiError(400, "Supplier not found", [{ field: "supplier", message: "Supplier not found" }]);
};

export const listProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = productFilter(String(req.query.search || ""));

  const [products, total] = await Promise.all([
    Product.find(filter).populate(populateProduct).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter)
  ]);

  res.json(new ApiResponse(200, "Fetched", products, paginationMeta(total, page, limit)));
});

export const searchProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = productFilter(String(req.query.q || ""));

  const [products, total] = await Promise.all([
    Product.find(filter).populate(populateProduct).sort({ name: 1 }).skip(skip).limit(limit),
    Product.countDocuments(filter)
  ]);

  res.json(new ApiResponse(200, "Fetched", products, paginationMeta(total, page, limit)));
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate(populateProduct);
  if (!product) throw new ApiError(404, "Product not found");

  res.json(new ApiResponse(200, "Fetched", product));
});

export const createProduct = asyncHandler(async (req, res) => {
  await ensureRefs(req.body.category, req.body.supplier);
  const product = await Product.create(req.body);
  await product.populate(populateProduct);

  res.status(201).json(new ApiResponse(201, "Product created", product));
});

export const updateProduct = asyncHandler(async (req, res) => {
  if (req.body.category || req.body.supplier) {
    const current = await Product.findById(req.params.id);
    if (!current) throw new ApiError(404, "Product not found");
    await ensureRefs(String(req.body.category || current.category), String(req.body.supplier || current.supplier));
  }

  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate(
    populateProduct
  );
  if (!product) throw new ApiError(404, "Product not found");

  res.json(new ApiResponse(200, "Product updated", product));
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");

  res.json(new ApiResponse(200, "Product deleted", {}));
});

export const uploadProductImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Image file is required");

  const image = `/uploads/products/${req.file.filename}`;
  const product = await Product.findByIdAndUpdate(req.params.id, { image }, { new: true, runValidators: true }).populate(
    populateProduct
  );
  if (!product) throw new ApiError(404, "Product not found");

  res.json(new ApiResponse(200, "Product image uploaded", product));
});

const parseCsv = (content: string) => {
  const [headerLine, ...lines] = content.split(/\r?\n/).filter(Boolean);
  const headers = headerLine.split(",").map((header) => header.trim());

  return lines.map((line) => {
    const values = line.split(",").map((value) => value.trim());
    return headers.reduce<Record<string, string>>((row, header, index) => {
      row[header] = values[index] || "";
      return row;
    }, {});
  });
};

const normalizeProduct = (input: Record<string, any>) => ({
  name: input.name,
  sku: input.sku,
  barcode: input.barcode || "",
  description: input.description || "",
  category: input.category,
  purchasePrice: Number(input.purchasePrice || 0),
  sellingPrice: Number(input.sellingPrice || 0),
  quantity: Number(input.quantity || 0),
  reorderLevel: Number(input.reorderLevel || 0),
  supplier: input.supplier,
  image: input.image || "",
  status: input.status || "active"
});

export const importProducts = asyncHandler(async (req, res) => {
  let products: Record<string, any>[] = Array.isArray(req.body.products) ? req.body.products : [];

  if (req.file) {
    const content = await fs.readFile(req.file.path, "utf8");
    const ext = path.extname(req.file.originalname).toLowerCase();
    products = ext === ".json" ? JSON.parse(content) : parseCsv(content);
  }

  if (!Array.isArray(products) || products.length === 0) {
    throw new ApiError(400, "No products found to import");
  }

  const normalized = products.map(normalizeProduct);
  const created = await Product.insertMany(normalized, { ordered: false });

  res.status(201).json(new ApiResponse(201, "Products imported", { count: created.length, products: created }));
});

export const exportProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find().sort({ name: 1 }).lean();
  const headers = [
    "name",
    "sku",
    "barcode",
    "description",
    "category",
    "purchasePrice",
    "sellingPrice",
    "quantity",
    "reorderLevel",
    "supplier",
    "image",
    "status"
  ];

  const rows = products.map((product) =>
    headers
      .map((header) => {
        const value = String((product as any)[header] ?? "");
        return `"${value.replace(/"/g, '""')}"`;
      })
      .join(",")
  );

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=products.csv");
  res.status(200).send([headers.join(","), ...rows].join("\n"));
});
