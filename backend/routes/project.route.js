import express from "express";
import {addMemberToProject, assignProjectManager, createProject, deleteProject, getAllProjects, getProjecstForUser, getProjectById, removeMemberFromProject, submitProjectFile, updateProject } from "../controllers/project.controller.js";
import {allowRoles, protectRoute} from '../middleware/auth.middleware.js'
import upload from '../middleware/uploadMiddleware.js'

const router = express.Router();

const permittedRoles = ['admin', 'project-manager']

router.post('/create', protectRoute, allowRoles(...permittedRoles), createProject);

router.get('/', protectRoute, getAllProjects);

router.get('/my-projects', protectRoute, getProjecstForUser);

router.get('/:id', protectRoute, getProjectById);

router.put('/:id', protectRoute, allowRoles(...permittedRoles),  updateProject);

router.delete('/:id', protectRoute, allowRoles(...permittedRoles), deleteProject);

router.put('/add-member/:id', protectRoute, allowRoles(...permittedRoles), addMemberToProject);

router.delete('/remove-member/:id', protectRoute, allowRoles(...permittedRoles), removeMemberFromProject);

router.post('/:id/submit', protectRoute, upload.single('zipfile'), submitProjectFile);

router.put("/:id/assign-manager", protectRoute, assignProjectManager);



export default router;