
import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  getUsersSchema,
  updateProfileSchema,
  updateUserRoleSchema,
} from "./user.validation.js";
import { userController } from "./users.controller.js";
import { upload } from "../../middlewares/upload.middleware.js";
export const userRoutes = Router();

userRoutes.use(authenticate);

userRoutes.get(
  "/managers",
  authorizeRoles("admin"),
  userController.getManagers,
);

userRoutes.get(
  "/",
  authorizeRoles("admin"),
  validate(getUsersSchema),
  userController.getAllUsers,
);

userRoutes.patch(
  "/:id/role",
  authorizeRoles("admin"),
  validate(updateUserRoleSchema),
  userController.updateUserRole,
);

userRoutes.get("/profile", userController.getProfile);
userRoutes.post(
  "/profile/image",
  upload.single("image"),
  userController.uploadProfileImage,
);
userRoutes.patch(
  "/profile",
  validate(updateProfileSchema),
  userController.updateProfile,
);
