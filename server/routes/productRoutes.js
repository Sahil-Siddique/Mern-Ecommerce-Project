import express from "express";
import { getAllProduct, createProduct, updateProduct, deleteProduct, getSingleProduct, getAdminProducts, createProductReview, getReviews, deleteReview, delReviewByAdmin} from "../controller/productController.js";
import {verifyUserAuth, roleBasedAccess} from "../middleware/userAuth.js";
const router = express.Router();

router.get("/products", getAllProduct)
router.get("/product/:id", getSingleProduct)
router.route("/review")
.put(verifyUserAuth, createProductReview)
.delete(verifyUserAuth, deleteReview)

// Admin Routes
router.get("/admin/products", verifyUserAuth, roleBasedAccess("admin"), getAdminProducts)
router.post("/admin/product/create", verifyUserAuth, roleBasedAccess("admin"), createProduct)
router.route("/admin/product/:id")
.put(verifyUserAuth, roleBasedAccess("admin"), updateProduct)
.delete(verifyUserAuth, roleBasedAccess("admin"), deleteProduct)
router.route("/admin/reviews")
.get(verifyUserAuth, roleBasedAccess("admin"), getReviews)
.delete(verifyUserAuth, roleBasedAccess("admin"), delReviewByAdmin)

export default router;