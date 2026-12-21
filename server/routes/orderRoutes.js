import express from "express";
import {createNewOrder, getSingleOrder, getMyOrders, getAdminOrders, updateOrderStatus, deleteOrder} from "../controller/orderController.js";
import { verifyUserAuth, roleBasedAccess } from "../middleware/userAuth.js";

const router = express.Router();

router.route("/new/order").post(verifyUserAuth, createNewOrder)
router.get("/orders/user", verifyUserAuth, getMyOrders)
router.get("/order/:id", verifyUserAuth, getSingleOrder)
router.route("/admin/order/:id")
.put(verifyUserAuth, roleBasedAccess("admin"), updateOrderStatus)
.delete(verifyUserAuth, roleBasedAccess("admin"), deleteOrder)
router.get("/admin/orders", verifyUserAuth, roleBasedAccess("admin"), getAdminOrders)

export default router;