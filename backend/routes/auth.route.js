import express from "express"
import User from '../models/User.js'
import { assignUserRole, deleteAuthAccount, getAllDeveloper, getAllUser, getLoggedInUser, getUserDetails, login, logout, removeUser, signup, updateAuthDetails } from "../controllers/auth.controller.js";
import { allowRoles, protectRoute } from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.js";
const router = express.Router();

router.post("/signup", upload.single("avatar"), signup);

router.post('/login',login);

router.put("/update", protectRoute, upload.single("avatar"), updateAuthDetails);

router.post('/logout', logout);

router.get('/all', protectRoute, allowRoles('project-manager'), getAllDeveloper);

router.get('/allUser', protectRoute, allowRoles('admin'), getAllUser);

router.get('/me', protectRoute, getLoggedInUser);

router.delete("/:id",protectRoute,removeUser);

router.put("/assign-role", protectRoute, assignUserRole);

router.get("/user/:id", protectRoute, getUserDetails);

router.delete("/me/delete", protectRoute, deleteAuthAccount);

export default router