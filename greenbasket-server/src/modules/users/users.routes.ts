import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { updateProfileSchema } from "./user.validation.js";
import { userController } from "./users.controller.js";

export const userRoutes = Router();

userRoutes.use(authenticate);

userRoutes.get("/profile", userController.getProfile);

userRoutes.patch(
  "/profile",
  validate(updateProfileSchema),
  userController.updateProfile,
);