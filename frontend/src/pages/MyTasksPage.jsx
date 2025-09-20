// src/pages/MyTasksPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance";
import { motion } from "framer-motion";

const MyTasksPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance
      .get(`/task/my/${projectId}`, { withCredentials: true }) // ✅ corrected API path
      .then((res) => {
        setTasks(res.data.tasks || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching my tasks:", err);
        setLoading(false);
      });
  }, [projectId]);

  if (loading)
    return (
      <div className="p-6 text-lg font-medium animate-pulse text-blue-600">
        Loading tasks...
      </div>
    );

  return (
    <div className="p-6">
      {/* Page Title */}
      <motion.h1
        className="text-3xl font-extrabold mb-6 text-gray-800"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        My Tasks
      </motion.h1>

      {/* Back Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="mb-6 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md hover:shadow-lg"
        onClick={() => navigate(-1)}
      >
        ← Back to Projects
      </motion.button>

      {tasks.length === 0 ? (
        <motion.p
          className="text-gray-500 text-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          No tasks assigned in this project.
        </motion.p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task, index) => (
            <motion.div
              key={task._id}
              className="p-5 rounded-2xl shadow-lg bg-gradient-to-br from-white via-blue-50 to-indigo-50 border border-gray-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.03 }}
            >
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                {task.title}
              </h3>
              <p className="text-gray-600 mb-3">{task.description}</p>

              {/* Status Badge */}
              <motion.span
                className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-2 ${
                  task.status === "Completed"
                    ? "bg-green-100 text-green-700"
                    : task.status === "In Progress"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-red-100 text-red-700"
                }`}
                whileHover={{ scale: 1.1 }}
              >
                {task.status}
              </motion.span>

              <p className="text-sm text-gray-500">
                Assigned By:{" "}
                <span className="font-medium text-gray-700">
                  {task.assignedBy?.name}
                </span>{" "}
                ({task.assignedBy?.email})
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTasksPage;
