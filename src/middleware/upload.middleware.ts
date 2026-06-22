import path from "path";
import fs from "fs";
import multer from "multer";
import { ApiError } from "../utils/ApiError";

const uploadRoot = path.join(process.cwd(), "uploads");
const productDir = path.join(uploadRoot, "products");
const avatarDir = path.join(uploadRoot, "avatars");
const importDir = path.join(uploadRoot, "imports");

for (const dir of [uploadRoot, productDir, avatarDir, importDir]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const storage = (folder: string) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, folder),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      const base = path.basename(file.originalname, ext).replace(/[^a-z0-9_-]/gi, "-").toLowerCase();
      cb(null, `${base}-${Date.now()}${ext}`);
    }
  });

const imageFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  if (!file.mimetype.startsWith("image/")) {
    return cb(new ApiError(400, "Only image files are allowed"));
  }
  return cb(null, true);
};

export const productImageUpload = multer({
  storage: storage(productDir),
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

export const avatarUpload = multer({
  storage: storage(avatarDir),
  fileFilter: imageFilter,
  limits: { fileSize: 3 * 1024 * 1024 }
});

export const importUpload = multer({
  storage: storage(importDir),
  limits: { fileSize: 10 * 1024 * 1024 }
});
