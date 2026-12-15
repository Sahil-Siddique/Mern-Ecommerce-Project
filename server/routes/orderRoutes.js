import express from "express";
import {createNewOrder, getSingleOrder, getMyOrders, getAdminOrders, updateOrderStatus, deleteOrder} from "../controller/orderController.js";
import { verifyUserAuth, roleBasedAccess } from "../middleware/userAuth.js";

const router = express.Router();

router.route("/order/new").post(verifyUserAuth, createNewOrder)
router.get("/orders/user", verifyUserAuth, getMyOrders)
router.route("/admin/order/:id")
.get(verifyUserAuth, roleBasedAccess("admin"), getSingleOrder)
.put(verifyUserAuth, roleBasedAccess("admin"), updateOrderStatus)
.delete(verifyUserAuth, roleBasedAccess("admin"), deleteOrder)
router.get("/admin/orders", verifyUserAuth, roleBasedAccess("admin"), getAdminOrders)
export default router;