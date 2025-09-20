import React, { useEffect, useState } from "react";
import { useAuth } from "../context/authContext";
import { toast } from "react-toastify";
import axiosInstance from "../utils/axiosInstance";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const AllProjectPage = () => {
  const [projects, setProjects] = useState([]);
  const { authUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [filterProjects, setFilterProjects] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await axiosInstance.get("/projects/", {
          withCredentials: true,
        });
        setProjects(res.data);
      } catch (error) {
        console.log("Error fetching Project in all project", error.message);
        toast.error("Access Denied");
      } finally {
        setLoading(false);
      }
    };

    if (authUser) {
      fetchProjects();
    }
  }, [authUser]);

  if (loading) {
    return <div className="p-6 text-gray-600">Loading projects...</div>;
  }

  if (projects.length === 0) {
    return <div className="p-6 text-gray-600">No projects found.</div>;
  }

  // ✅ Apply filter
  const filteredProjects =
    filterProjects === "all"
      ? projects
      : projects.filter(
          (project) =>
            project.status.toLowerCase() === filterProjects.toLowerCase()
        );

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* Sticky Header */}
      <motion.div
        className="sticky top-20 bg-white/70 backdrop-blur-md z-20 pb-4 pt-2 shadow rounded-xl"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-extrabold mb-4 text-gray-800 text-center">
          All Projects
        </h1>

        {/* ✅ Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-3">
          {["all", "pending", "in-progress", "completed"].map((status, idx) => (
            <motion.button
              key={status}
              onClick={() => setFilterProjects(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border shadow-sm transition-all
                ${
                  filterProjects === status
                    ? "bg-blue-500 text-white border-blue-500 scale-105"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                }`}
              whileHover={{ scale: 0.5 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              {status === "pending"
                ? "Pending"
                : status === "in-progress"
                ? "In-Progress"
                : status.charAt(0).toUpperCase() + status.slice(1)}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* ✅ Scrollable Projects */}
      <div className="flex-1 mt-8 overflow-visible">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-4 border-4 border-transparent">
          {filteredProjects.map((project, index) => (
            <motion.div
              key={project._id}
              onClick={() => navigate(`/projects/${project._id}`)}
              className="relative bg-white p-5 rounded-2xl shadow-md border border-gray-200 cursor-pointer 
                        transition-all hover:shadow-2xl hover:border-blue-400"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              whileHover={{ scale: 1.05, zIndex: 10 }}
              whileTap={{ scale: 0.98 }}
            >
              <h2 className="text-lg font-semibold text-gray-800 mb-2">
                {project.name}
              </h2>

              <p className="text-sm text-gray-600 mb-1">
                <span className="font-medium">Created By:</span> {project.createdBy?.name}
              </p>

              <p className="text-sm text-gray-600 mb-1">
                <span className="font-medium">Project Manager:</span>{" "}
                {project.projectManager ? project.projectManager.name : "Not Assigned"}
              </p>

              <p className="text-sm text-gray-600 mb-3">
                <span className="font-medium">Status:</span>{" "}
                <motion.span
                  className="capitalize font-semibold"
                  animate={{
                    color:
                      project.status === "completed"
                        ? "#16a34a"
                        : project.status === "in-progress"
                        ? "#eab308"
                        : project.status === "pending"
                        ? "#dc2626"
                        : "#374151",
                  }}
                >
                  {project.status}
                </motion.span>
              </p>

              <div className="bg-gray-50 p-3 rounded-lg">
                <h3 className="font-semibold text-gray-700 mb-2">Members:</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600">
                  {project.members.map((member) => (
                    <li key={member._id}>
                      <span className="font-medium">{member.name}</span> ({member.email})
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

          ))}
        </div>
      </div>
    </div>
  );
};

export default AllProjectPage;
