import Task from '../models/Task.js';
import Project from '../models/Project.js';

export const assignTask = async (req, res) => {
  try {
    const { projectId, developerId, title, description } = req.body;

    // 1. Find the project
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // 2. Convert all project members to string IDs
    const memberIds = project.members.map((m) => m.toString());

    console.log("Project members:", memberIds);
    console.log("Input developerId:", developerId);

    // 3. Check if developer is part of project
    if (!memberIds.includes(developerId.toString())) {
      return res
        .status(400)
        .json({ message: "Developer is not a member of this project" });
    }

    // 4. Create a new task
    const task = new Task({
      project: projectId,
      assignedBy: req.user._id,   // logged-in user as assigner
      assignedTo: developerId,
      title,
      description,
      status: "Pending",
    });

    await task.save();

    // 5. Add the task ID to the project’s tasks array
    project.tasks.push(task._id);
    await project.save();

    res.status(201).json({
      message: "Task assigned successfully",
      task,
      project,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate("project", "name description")  // populate project details
      .populate("assignedBy", "name email")     // optional
      .populate("assignedTo", "name email");    // optional

    res.status(200).json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// // Controller to get tasks assigned to the logged-in user
// export const viewMyTask = async (req, res) => {
//     try {
//         const userId = req.user.id; // user info comes from auth middleware

//         const tasks = await Task.find({ assignedTo: userId }).populate("assignedTo", "name email");

//         if (!tasks.length) {
//             return res.status(404).json({ message: "No tasks assigned to you." });
//         }

//         res.status(200).json({ tasks });
//     } catch (error) {
//         console.error("Error fetching tasks:", error);
//         res.status(500).json({ message: "Server error while fetching tasks." });
//     }
// };

// controllers/taskController.js

export const viewMyTask = async (req, res) => {
  try {
    const { projectId } = req.params;  // get project ID from URL
    const userId = req.user._id;       // logged-in user

    // 1. Find all tasks for this user in the given project
    const tasks = await Task.find({
      project: projectId,
      assignedTo: userId,
    })
      .populate("project", "name description")
      .populate("assignedBy", "name email")
      .populate("assignedTo", "name email");

    // 2. If no tasks found
    if (!tasks || tasks.length === 0) {
      return res.status(404).json({ message: "No tasks found for this project" });
    }

    // 3. Send response
    res.status(200).json({
      message: "My tasks fetched successfully",
      tasks,
    });
  } catch (err) {
    console.error("Error fetching my tasks:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
