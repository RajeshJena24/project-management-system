import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/authContext";
import axiosInstance from "../utils/axiosInstance";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const { authUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState("all");
  const [selectedUserId, setSelectedUserId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axiosInstance.get("/auth/alluser", {
          withCredentials: true,
        });
        setUsers(res.data);
      } catch (error) {
        console.log("Error in All Users: ", error.message);
        toast.error("Access Denied");
      } finally {
        setLoading(false);
      }
    };
    if (authUser) fetchUsers();
  }, [authUser]);

  const handleRemoveUser = async (userId) => {
    try {
      await axiosInstance.delete(`/auth/${userId}`, {
        withCredentials: true,
      });
      toast.success("User Removed Successfully");
      setUsers((prevUsers) => prevUsers.filter((user) => user._id !== userId));
    } catch (error) {
      console.log("Error in Remove User", error.message);
      toast.error("Access Denied");
    }
  };

  const handleAssignRole = async (userId, role) => {
    try {
      const res = await axiosInstance.put(
        "/auth/assign-role",
        { userId, role },
        { withCredentials: true }
      );
      toast.success(res.data.message);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: role } : u))
      );
      setSelectedUserId(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to assign role");
    }
  };

  if (loading)
    return (
      <div className="text-center mt-10 text-lg font-semibold text-gray-600">
        Loading...
      </div>
    );

  if (users.length === 0)
    return (
      <div className="text-center mt-10 text-lg font-semibold text-gray-600">
        No User Found
      </div>
    );

  const filteredUsers =
    filterRole === "all"
      ? users
      : users.filter(
          (user) => user.role.toLowerCase() === filterRole.toLowerCase()
        );

  return (
    <div className="text-gray-800 px-6 py-8 min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
{/* Sticky Header + Filters */}
<motion.div
  className="sticky top-20 bg-white/80 backdrop-blur-md z-30 shadow-md rounded-xl px-4 py-3"
  initial={{ y: -20, opacity: 0 }}
  animate={{ y: 0, opacity: 1 }}
  transition={{ duration: 0.5 }}
>
  <h1 className="font-extrabold text-center text-3xl mb-4 text-gray-800">
    All Users
  </h1>

  {/* Filter Buttons */}
  <div className="flex justify-center flex-wrap gap-3">
    {["all", "project-manager", "developer", "pending"].map((role, idx) => (
      <motion.button
        key={role}
        onClick={() => setFilterRole(role)}
        className={`px-5 py-2 rounded-full text-sm font-medium transition-all border shadow-sm
          ${
            filterRole === role
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
          }`}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: idx * 0.1 }}
      >
        {role === "pending"
          ? "New User"
          : role === "project-manager"
          ? "Project Manager"
          : role.charAt(0).toUpperCase() + role.slice(1)}
      </motion.button>
    ))}
  </div>
</motion.div>

      {/* Scrollable User Cards */}
      <div className="flex-1 overflow-visible mt-6">
        {filteredUsers.length === 0 ? (
          <div className="text-center text-gray-500">No User Found</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 p-2">
            {filteredUsers.map((user, index) => (
              <motion.div
                key={user._id}
                className="bg-white rounded-2xl shadow-md p-6 
                              border-2 border-transparent hover:border-blue-500 
                              cursor-pointer transition-all duration-300 overflow-visible"
                onClick={() => navigate(`/users/${user._id}`)}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0px 8px 24px rgba(59,130,246,0.25)",
                }}
                whileTap={{ scale: 0.97 }}
              >
                <h2 className="font-semibold text-lg text-blue-600">
                  {user.name}
                </h2>
                <h3 className="text-gray-600 text-sm mt-1">{user.email}</h3>

                <p className="text-gray-500 mt-2 text-sm">
                  Role:{" "}
                  <motion.span
                    className="font-medium capitalize"
                    animate={{
                      color:
                        user.role === "project-manager"
                          ? "#2563eb"
                          : user.role === "developer"
                          ? "#16a34a"
                          : user.role === "pending"
                          ? "#dc2626"
                          : "#374151",
                    }}
                  >
                    {user.role}
                  </motion.span>
                </p>

                {/* Action Buttons */}
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm transition"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveUser(user._id);
                    }}
                  >
                    Remove
                  </button>

                  {selectedUserId === user._id ? (
                    <motion.div
                      className="flex flex-col gap-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <button
                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg text-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAssignRole(user._id, "project-manager");
                        }}
                      >
                        Make Project Manager
                      </button>
                      <button
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAssignRole(user._id, "developer");
                        }}
                      >
                        Make Developer
                      </button>
                      <button
                        className="bg-gray-400 hover:bg-gray-500 text-white px-3 py-1 rounded-lg text-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedUserId(null);
                        }}
                      >
                        Cancel
                      </button>
                    </motion.div>
                  ) : (
                    <button
                      className="bg-gray-400 hover:bg-gray-600 text-white px-3 py-1 rounded-lg text-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedUserId(user._id);
                      }}
                    >
                      {user.role?.toLowerCase() === "pending"
                        ? "Assign Role"
                        : "Edit Role"}
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllUsers;
