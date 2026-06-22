import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";
import { avatarUpload } from "../../middleware/upload.middleware";
import { validate } from "../../middleware/validate.middleware";
import { idParamsSchema, paginationQuerySchema, searchQuerySchema } from "../../utils/validators";
import { getUser, listUsers, searchUsers, updateProfile, uploadAvatar } from "./user.controller";
import { updateProfileSchema } from "./user.validation";

const router = Router();

router.use(authenticate);
router.get("/", requireRoles("admin", "manager"), validate({ query: paginationQuerySchema }), listUsers);
router.get("/search", requireRoles("admin", "manager"), validate({ query: searchQuerySchema }), searchUsers);
router.patch("/profile", validate({ body: updateProfileSchema }), updateProfile);
router.post("/upload-avatar", avatarUpload.single("avatar"), uploadAvatar);
router.get("/:id", requireRoles("admin", "manager"), validate({ params: idParamsSchema }), getUser);

export default router;
