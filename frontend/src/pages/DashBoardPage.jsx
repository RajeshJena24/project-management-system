import React, { useEffect, useState } from "react";
import { useAuth } from "../context/authContext";
import { toast } from "react-toastify";
import axiosInstance from "../utils/axiosInstance";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0 },
};

const memberVariants = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0 },
};

const DashBoardPage = () => {
  const [projects, setProjects] = useState([]);
  const { authUser } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await axiosInstance.get("/projects/", {
          withCredentials: true,
        });
        setProjects(res.data);
      } catch (error) {
        console.log("Error in fetching project in Dashboard: ", error.message);
        toast.error("Error occurred");
      } finally {
        setLoading(false);
      }
    };

    if (authUser) {
      fetchProjects();
    }
  }, [authUser]);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-6 text-gray-600"
      >
        Loading projects...
      </motion.div>
    );
  }

  if (projects.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-6 text-gray-600"
      >
        No projects found.
      </motion.div>
    );
  }

  return (
    <div className="p-6 h-[calc(100vh-80px)] flex flex-col">
      {/* Sticky Header */}
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 bg-white z-20 pb-4 pt-2 shadow-md border-b border-gray-200 p-4 rounded-2xl"
      >
        <h1 className="text-4xl font-extrabold text-center bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-500 text-transparent bg-clip-text">
          Dashboard
        </h1>
      </motion.div>

      {/* Scrollable Projects Section */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="flex-1 overflow-visible mt-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => (
            <motion.div
              key={project._id}
              variants={cardVariants}
              whileHover={{
                scale: 1.03,
                boxShadow: "0px 10px 25px rgba(59,130,246,0.2)",
              }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="relative bg-white p-6 rounded-2xl shadow-sm border border-gray-200 overflow-hidden group"
            >
              {/* Hover Gradient Overlay */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity"
              />

              <div className="relative z-10">
                <h2 className="text-xl font-bold text-red-500 mb-2">
                  {project.name}
                </h2>

                <p className="text-sm text-gray-700 mb-2">
                  <span className="font-medium text-gray-900">Description:</span>{" "}
                  {project.description}
                </p>

                <p className="text-sm text-gray-700 mb-3">
                  <span className="font-medium text-gray-900">Status:</span>{" "}
                  <motion.span
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      repeatType: "reverse",
                    }}
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      project.status === "completed"
                        ? "bg-green-100 text-green-700"
                        : project.status === "in-progress"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {project.status}
                  </motion.span>
                </p>

                <div className="bg-gray-100 p-3 rounded-lg border border-gray-200">
                  <h3 className="font-semibold text-gray-800 mb-2">Members:</h3>
                  <motion.ul
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="list-disc pl-5 space-y-1 text-sm text-gray-700"
                  >
                    {project.members.map((m) => (
                      <motion.li key={m._id} variants={memberVariants}>
                        <span className="font-medium text-blue-700">
                          {m.name}
                        </span>{" "}
                        <span className="text-gray-500">({m.email})</span>
                      </motion.li>
                    ))}
                  </motion.ul>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default DashBoardPage;
