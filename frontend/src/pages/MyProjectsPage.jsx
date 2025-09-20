import React, { useEffect, useState } from "react";
import { useAuth } from "../context/authContext";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance";
import { motion } from "framer-motion";

const MyProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const { authUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance
      .get("/projects/my-projects", { withCredentials: true })
      .then((res) => setProjects(res.data))
      .catch(() => console.error("Access denied"));
  }, []);

  const handleMemberClick = (memberId) => {
    navigate(`/user/${memberId}`);
  };

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <motion.div
        className="sticky top-16 z-10 p-5 bg-white/70 backdrop-blur-md shadow rounded-xl"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-extrabold text-gray-800">
          My Projects
        </h1>
      </motion.div>

      {/* Projects List */}
      <div className="pt-12 space-y-6">
        {projects.map((project, index) => (
          <motion.div
            key={project._id}
            className="border p-6 rounded-2xl bg-white shadow-md cursor-pointer hover:shadow-xl transition-all"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <h3 className="text-2xl font-bold text-gray-800">
              {project.name}
            </h3>
            <p className="text-gray-600 mt-2">{project.description}</p>

            {/* Members for Project Managers */}
            {authUser.role === "project-manager" && (
              <div className="mt-4">
                <p className="font-semibold text-gray-700">Members:</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {project.members.map((member) => (
                    <motion.button
                      key={member._id}
                      onClick={() => handleMemberClick(member._id)}
                      className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full hover:bg-blue-200 shadow-sm"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {member.name}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Tasks for Developers */}
            {authUser.role === "developer" && (
              <motion.button
                className="mt-4 text-white font-medium px-4 py-2 rounded-lg bg-gradient-to-r from-red-400 to-red-600 shadow hover:shadow-lg"
                onClick={() => navigate(`/my/${project._id}`)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                View My Tasks
              </motion.button>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default MyProjectsPage;
