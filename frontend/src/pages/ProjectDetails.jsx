import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance";
import { toast } from "react-toastify";
import { useAuth } from "../context/authContext";
import { motion } from "framer-motion";

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const { authUser } = useAuth();
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [showAddMemberInput, setShowAddMemberInput] = useState(false);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await axiosInstance.get(`/projects/${id}`, {
          withCredentials: true,
        });
        setProject(res.data);
      } catch (error) {
        toast.error("Failed to load project details");
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [id]);

  // 🔘 Add Member
  const handleAddMember = async () => {
    if (!newMemberEmail) return toast.error("Enter a Member Email");
    try {
      const res = await axiosInstance.put(
        `/projects/add-member/${id}`,
        { memberEmail: newMemberEmail },
        { withCredentials: true }
      );
      setProject(res.data);
      toast.success("Member added successfully");
      setNewMemberEmail("");
      setShowAddMemberInput(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add member");
    }
  };

  // 🔘 Remove Member
  const handleRemoveMember = async (memberId) => {
    try {
      await axiosInstance.delete(`/projects/remove-member/${id}`, {
        data: { memberId },
        withCredentials: true,
      });

      setProject((prev) => ({
        ...prev,
        members: prev.members.filter((m) => m._id !== memberId),
      }));

      toast.success("Member removed successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove member");
    }
  };

  // 🔘 Update Status
  const handleUpdateStatus = async (status) => {
    try {
      const res = await axiosInstance.put(
        `/projects/${id}`,
        { status },
        { withCredentials: true }
      );
      setProject(res.data);
      toast.success("Status updated to " + status);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  // 🔘 Change Project Manager
  const handleChangePM = async (pmIdentifier) => {
    try {
      const res = await axiosInstance.put(
        `/projects/${id}`,
        { projectManager: pmIdentifier },
        { withCredentials: true }
      );
      setProject(res.data);
      toast.success("Project Manager updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update Project Manager");
    }
  };

  if (loading) return <div className="p-6 text-gray-600">Loading project details...</div>;
  if (!project) return <div className="p-6 text-gray-600">Project not found</div>;

  // ✅ Status badge colors
  const statusColors = {
    pending: "bg-yellow-100 text-yellow-700 border-yellow-300",
    "in-progress": "bg-blue-100 text-blue-700 border-blue-300",
    completed: "bg-green-100 text-green-700 border-green-300",
  };

  return (
    <motion.div
      className="p-6 max-w-4xl mx-auto space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Back Button */}
      <motion.button
        onClick={() => navigate("/allprojects")}
        className="mb-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium shadow-sm"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        ⬅ Back to Projects
      </motion.button>

      {/* Project Info Card */}
      <motion.div
        className="bg-white shadow-md border border-gray-200 rounded-xl p-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl font-bold text-gray-800 mb-3">{project.name}</h1>
        <p className="text-gray-600 mb-2">
          <span className="font-medium">Created By:</span> {project.createdBy?.name}
        </p>
        <p className="text-gray-600 mb-2">
          <span className="font-medium">Project Manager:</span>{" "}
          {project.projectManager?.name || "Not Assigned"}
        </p>
        <p className="text-gray-600 mb-3 flex items-center gap-2">
          <span className="font-medium">Status:</span>
          <motion.span
            className={`px-2 py-1 rounded-full text-xs font-medium border ${
              statusColors[project.status.toLowerCase()] || "bg-gray-100 text-gray-600 border-gray-300"
            }`}
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            {project.status}
          </motion.span>
        </p>

        {/* 🔘 Status Update Buttons */}
        {(authUser?.role === "admin" || authUser?.role === "project-manager") && (
          <div className="flex gap-3 mt-2 flex-wrap">
            {["pending", "in-progress", "completed"].map((s) => (
              <motion.button
                key={s}
                className={`px-4 py-2 rounded-md text-sm text-white shadow-sm ${
                  s === "pending"
                    ? "bg-gray-500 hover:bg-gray-600"
                    : s === "in-progress"
                    ? "bg-blue-500 hover:bg-blue-600"
                    : "bg-green-500 hover:bg-green-600"
                }`}
                onClick={() => handleUpdateStatus(s)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {`Mark ${s.charAt(0).toUpperCase() + s.slice(1)}`}
              </motion.button>
            ))}
          </div>
        )}
      </motion.div>

      {/* Members Section */}
      <motion.div
        className="bg-white shadow-md border border-gray-200 rounded-xl p-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <h3 className="font-semibold text-gray-800 mb-4">Members</h3>
        <ul className="space-y-3 mb-4">
          {project.members.map((m, idx) => (
            <motion.li
              key={m._id || idx}
              className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-md"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <span className="text-gray-700">
                {m.name || "Unknown"}{" "}
                <span className="text-gray-500">({m.email})</span>
              </span>
              {(authUser?.role === "admin" || authUser?.role === "project-manager") && (
                <motion.button
                  className="text-red-600 hover:bg-red-100 px-3 py-1 rounded-md text-sm border border-red-300"
                  onClick={() => handleRemoveMember(m._id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Remove
                </motion.button>
              )}
            </motion.li>
          ))}
        </ul>

        {/* Add Member */}
        {(authUser?.role === "admin" || authUser?.role === "project-manager") &&
          (!showAddMemberInput ? (
            <motion.button
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm"
              onClick={() => setShowAddMemberInput(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              + Add Member
            </motion.button>
          ) : (
            <div className="flex gap-2 items-center">
              <input
                type="email"
                placeholder="Enter Member Email"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
                className="border border-gray-300 px-3 py-2 rounded-md w-64 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
              />
              <motion.button
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm"
                onClick={handleAddMember}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Confirm
              </motion.button>
              <motion.button
                className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded-md text-sm"
                onClick={() => {
                  setShowAddMemberInput(false);
                  setNewMemberEmail("");
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Cancel
              </motion.button>
            </div>
          ))}
      </motion.div>

      {/* Change Project Manager (Admin only) */}
      {authUser?.role === "admin" && (
        <motion.div
          className="bg-white shadow-md border border-gray-200 rounded-xl p-6"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7 }}
        >
          <h3 className="font-semibold text-gray-800 mb-3">Change Project Manager</h3>
          <select
            onChange={(e) => handleChangePM(e.target.value)}
            className="border border-gray-300 px-3 py-2 rounded-md w-64 text-sm focus:ring-2 focus:ring-purple-400 focus:outline-none mb-3"
            defaultValue=""
          >
            <option value="" disabled>
              Select from members
            </option>
            {project.members.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name} ({m.email})
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <input
              type="email"
              placeholder="Enter user email"
              className="border border-gray-300 px-3 py-2 rounded-md text-sm w-64 focus:ring-2 focus:ring-purple-400 focus:outline-none"
              id="pmEmail"
            />
            <motion.button
              onClick={() => {
                const email = document.getElementById("pmEmail").value;
                if (email) handleChangePM(email);
              }}
              className="px-4 py-2 bg-purple-600 text-white rounded-md text-sm hover:bg-purple-700"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Change
            </motion.button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ProjectDetails;
