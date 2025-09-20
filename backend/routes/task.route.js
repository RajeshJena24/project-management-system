import express from 'express';
import { assignTask, getTasks, viewMyTask } from '../controllers/task.controller.js';
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post('/assign', protectRoute, assignTask);

router.get("/", getTasks);

// router.get("/mytasks", protectRoute, viewMyTask);

router.get("/my/:projectId", protectRoute, viewMyTask);

export default router;