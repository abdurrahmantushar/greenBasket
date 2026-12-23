
import { Router } from "express";

import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorizeRoles } from "../../middlewares/role.middleware.js";
import { wishlistController } from "./wishlist.controller.js";

export const wishlistRoutes = Router();

wishlistRoutes.use(authenticate, authorizeRoles("customer"));

wishlistRoutes.get("/", wishlistController.getWishlist);

wishlistRoutes.post("/:productId", wishlistController.addToWishlist);

wishlistRoutes.delete("/:productId", wishlistController.removeFromWishlist);
