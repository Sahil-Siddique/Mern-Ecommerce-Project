import express from "express";
import { registerUser, loginUser, getAllUser, logoutUser, requestResetPassword, resetPassword, getUserDetails, updatePassword, updateProfile, getSingleUser, updateUserRole, deleteUser} from "../controller/userController.js";
import { verifyUserAuth , roleBasedAccess} from "../middleware/userAuth.js";

const router = express.Router();

router.route("/register").post(registerUser)
router.post("/login", loginUser)
router.get("/logout", logoutUser)
router.post("/password/forgot", requestResetPassword)
router.put("/password/reset/:token", resetPassword)
router.get("/profile", verifyUserAuth, getUserDetails)
router.put("/password/update", verifyUserAuth, updatePassword)
router.put("/profile/update", verifyUserAuth, updateProfile)

// Admin Routes
router.get("/admin/users", verifyUserAuth, roleBasedAccess("admin"), getAllUser)
router.route("/admin/user/:id")
.get(verifyUserAuth, roleBasedAccess("admin"), getSingleUser)
.put(verifyUserAuth, roleBasedAccess("admin"), updateUserRole)
.delete(verifyUserAuth, roleBasedAccess("admin"), deleteUser)

export default router;