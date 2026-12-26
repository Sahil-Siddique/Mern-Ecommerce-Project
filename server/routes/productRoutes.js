import express from "express";
import { getAllProduct, createProduct, updateProduct, deleteProduct, getSingleProduct, getAdminProducts, createProductReview, getReviews, deleteReview, delReviewByAdmin} from "../controller/productController.js";
import {verifyUserAuth, roleBasedAccess} from "../middleware/userAuth.js";
const router = express.Router();

// router.get("/products", getAllProduct).post("/products", createProduct)
router.get("/products", getAllProduct)
router.get("/admin/products", verifyUserAuth, roleBasedAccess("admin"), getAdminProducts)

router.post("/admin/product/create", verifyUserAuth, roleBasedAccess("admin"), createProduct)

router.get("/product/:id", getSingleProduct)

router.route("/admin/product/:id")
.put(verifyUserAuth, roleBasedAccess("admin"), updateProduct)
.delete(verifyUserAuth, roleBasedAccess("admin"), deleteProduct)

router.route("/review")
.put(verifyUserAuth, createProductReview)
.delete(verifyUserAuth, deleteReview)

router.delete("/admin/review", verifyUserAuth, roleBasedAccess("admin"), delReviewByAdmin)

router.get("/reviews", getReviews)

export default router;