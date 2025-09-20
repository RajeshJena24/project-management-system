import express from 'express';
import Project from "../models/Project.js"
import { isAdminOrProjectCreator } from '../utils/permission.js';
import User from '../models/User.js';

export const createProject = async (req,res) => {
    try {
        let project;
        if(req.user.role==="admin") {
            const {name, description, members} = req.body;
            if(!name || !description) {
                return res.status(400).json({message: "Please enter all fields"});
            }
            project = new Project ({
                name,
                description,
                createdBy: req.user._id,
                members: [...(members || [])],
                status: "pending"
                
            });
            await project.save();
        }
        else {
            return res.status(400).json({message:"Access Denied"})
        }
        return res.status(200).json(project);
    }
    catch(error) {
        console.log("Error in Create Project: ", error.message);
        return res.status(500).json({message: "Internal Server Error"});
    }
}


export const getAllProjects = async (req, res) => {
    try {
        let projects;

        if (req.user.role === "admin") {
            // Admin can see ALL projects
            projects = await Project.find()
                .populate('createdBy', 'name')
                .populate('members', 'name email')
                .populate('projectManager', 'name email')
        } else {
            // Other users can see only their assigned projects
            projects = await Project.find({
                members: req.user._id
            })
            .populate('createdBy', 'name')
            .populate('members', 'name email');
        }

        return res.status(200).json(projects);
    } catch (error) {
        console.log("Error in getAllProjects controller: ", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


export const getProjectById = async(req,res) => {
    try{
        const project = await Project.findById(req.params.id)
            .populate('members', 'name email')
            .populate('createdBy', 'name');

        if(!project) {
            return res.status(400).json({message: 'Project not found'});
        }
        if(!isAdminOrProjectCreator(req.user, project)) {
            return res.status(403).json({message: "Not authorized"});
        }

        return res.status(200).json(project);
    }
    catch(error) {
        console.log("Error in getProject ById", error.message);
        return res.status(500).json({message:"Internal Server Error"})
    }
};


// ✅ Correct updateProject function
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, projectManager } = req.body;

    let project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // ✅ Update basic fields
    if (title) project.title = title;
    if (description) project.description = description;
    if (status) project.status = status;

    // ✅ Handle Project Manager update
    if (projectManager) {
      let newManager = null;

      if (projectManager.includes("@")) {
        // If email is passed
        newManager = await User.findOne({ email: projectManager });
        if (!newManager) {
          return res.status(404).json({ message: "User with this email not found" });
        }
      } else {
        // If ObjectId is passed
        newManager = await User.findById(projectManager);
        if (!newManager) {
          return res.status(404).json({ message: "User with this ID not found" });
        }
      }

      project.projectManager = newManager._id;
    }

    await project.save();

    // ✅ Populate members & manager so frontend sees full details immediately
    const updatedProject = await Project.findById(id)
      .populate("projectManager", "name email role")
      .populate("members", "name email role");

    res.status(200).json(updatedProject);
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ message: "Server error" });
  }
};


export const deleteProject = async (req,res) => {
    try {
        const project = await Project.findByIdAndDelete(req.params.id);

        if(!project) {
            return res.status(404).json({message: "Project not found"});
        }

        if(!isAdminOrProjectCreator(req.user, project)) {
            return res.status(403).json({message: "Unauthorized - to delete the project"});
        }

        return res.status(200).json({message: "Project deleted"});

    }
    catch(error) {
        console.log("Error in Delete project controller: ", error.message);
        return res.status(500).json({message: "Internal Server Error"});
    }
};


// controllers/projectController.js

export const addMemberToProject = async (req, res) => {
  try {
    const { memberEmail } = req.body;
    const projectId = req.params.id;

    // find user by email
    const user = await User.findOne({ email: memberEmail });
    if (!user) return res.status(404).json({ message: "User not found" });

    // find project
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    // check if already exists
    if (project.members.includes(user._id)) {
      return res.status(400).json({ message: "User already a member" });
    }

    // push and save
    project.members.push(user._id);
    await project.save();

    // ✅ populate members before sending response
    const updatedProject = await Project.findById(projectId)
      .populate("members", "name email")
      .populate("createdBy", "name email")
      .populate("projectManager", "name email");

    res.json(updatedProject);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};



export const removeMemberFromProject = async(req,res) => {
    try {
        const {memberId} = req.body;

        const project = await Project.findById(req.params.id);

        if(!project) {
            return res.status(404).json({message: "Project not found"});
        }

        if(!isAdminOrProjectCreator(req.user, project)) {
            return res.status(403).json({message: "Unauthorized - to delete the project"});
        }

        project.members = project.members.filter (
            id => id.toString() !== memberId
        );

        await project.save();
        return res.status(200).json(project)
    }
    catch(error) {
        console.log("Error in remove memebers to project controller: ", error.message);
        return res.status(500).json({message: "Internal Server Error"});
    }
}


export const submitProjectFile = async(req,res) => {
    try {
        const projectId = req.params.id;
        const file = req.file;


        if(!file) {
            return res.status(400).json({message: "No file uploaded"});
        }

        const project = await Project.findById(projectId);

        if(!project) {
            return res.status(404).json({message: "Project not found"});
        }

        const isAdmin = req.user.role === 'admin';
        const isProjectMember = project.members.some(member => member.equals(req.user._id));

        if (!isAdmin && !isProjectMember) {
            return res.status(403).json({ message: 'Only project members or admin can submit files' });
        }


        const submission = {
            filename: file.originalname,
            filepath: file.path,
            submittedBy: req.user._id
        };

        project.submissions.push(submission);
        await project.save();

        return res.status(200).json({message: "FIle submitted sucessfully", submission});
    }
    catch(error) {
        console.log("Error in submit project: ", error.message);
        return res.status(500).json({message: "Internal Server error"})
    }
}


export const getProjecstForUser = async(req,res) => {
    try {
        const user = req.user;

        let projects;

        if(user.role === 'project-manager') {
            projects = await Project.find({$or: [{createdBy: user._id}, {projectManager: user._id}]}).populate('members', 'name email');
        }
        else if(user.role === 'developer') {
            projects = await Project.find({members: user._id}).populate('createdBy','name');
        }
        else {
            return res.status(400).json("Access denied");
        }

        return res.status(200).json(projects);
    }
    catch(error) {
        console.log("Error in get Projects fo user controller: ",error.message)
        return res.status(500).json({message:"Internal Server Error"})
    }
}


export const assignProjectManager = async(req,res) => {
    try {
        const {projectManagerId} = req.body;
        const {id: projectId} = req.params;

        const project = await Project.findById(projectId);
        if(!project) {
            return res.status(404).json({message: "Project Not Found"});
        }

        const isCreator = project.createdBy.toString() === req.user._id.toString();
        const isAdmin = req.user.role === "admin";

        if(!isCreator && !isAdmin) {
            return res.status(403).json({message: "Access Denied"});
        }

        project.projectManager = projectManagerId;
        await project.save();

        return res.status(200).json({message: "Project Manager Assigned Successfully"});
    }
    catch(error) {
        console.log("Error in Assigning Project Manager Controller: ", error.message);
        return res.status(500).json({message: "Internal Server Error"});
    }
}
