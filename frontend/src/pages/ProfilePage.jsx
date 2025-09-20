import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import axiosInstance from "../utils/axiosInstance";
import { useAuth } from "../context/authContext";
import { motion } from "framer-motion";

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const { logout } = useAuth();
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [selectedFile, setSelectedFile] = useState(null);

  const fetchingLoggedInUser = async () => {
    try {
      const response = await axiosInstance.get("/auth/me", {
        withCredentials: true,
      });
      setUser(response.data);
      setFormData({
        name: response.data.name || "",
        email: response.data.email || "",
      });
    } catch (error) {
      console.log("Error in Profile Page: ", error.message);
      toast.error("Failed to load Profile!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchingLoggedInUser();
  }, []);

  const handleInputChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleFileChange = (e) => setSelectedFile(e.target.files[0]);

  const handleUpdate = async () => {
    try {
      const form = new FormData();
      form.append("name", formData.name);
      form.append("email", formData.email);
      if (selectedFile) form.append("avatar", selectedFile);

      await axiosInstance.put("/auth/update", form, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Profile updated successfully!");
      setIsEditing(false);
      fetchingLoggedInUser();
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure? This cannot be undone.")) return;

    try {
      const res = await axiosInstance.delete("/auth/me/delete", {
        withCredentials: true,
      });
      toast.success(res.data.message);
      logout();
      window.location.href = "/login";
    } catch (err) {
      console.error("Error deleting account:", err);
      toast.error(err.response?.data?.message || "Failed to delete account");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-gray-600">
        Loading Profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen text-red-500">
        User not found
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-150 bg-gradient-to-br from-indigo-50 via-white to-indigo-100 px-4 rounded">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-md w-full bg-white shadow-xl rounded-2xl p-8 text-center"
      >
        {/* Avatar */}
        <div className="relative w-40 h-40 mx-auto mb-6">
          {user.avatar ? (
            <motion.img
              src={user.avatar}
              alt="User Avatar"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
              className="w-40 h-40 rounded-full object-cover shadow-lg border-4 border-indigo-200"
            />
          ) : (
            <div className="w-40 h-40 rounded-full flex items-center justify-center bg-gray-200 text-gray-500 text-lg font-semibold shadow-inner">
              No Image
            </div>
          )}

          {isEditing && (
            <>
              <label
                htmlFor="avatarUpload"
                className="absolute bottom-2 right-2 bg-indigo-500 text-white rounded-full w-9 h-9 flex items-center justify-center cursor-pointer shadow-md hover:bg-indigo-600 transition"
              >
                +
              </label>
              <input
                type="file"
                id="avatarUpload"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </>
          )}
        </div>

        {/* Info */}
        <div className="text-left space-y-3">
          {isEditing ? (
            <>
              <div>
                <strong>Name:</strong>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="ml-2 border px-2 py-1 rounded w-3/4 focus:ring focus:ring-indigo-300"
                />
              </div>
              <div>
                <strong>Email:</strong>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="ml-2 border px-2 py-1 rounded w-3/4 focus:ring focus:ring-indigo-300"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <strong>Name:</strong> {user.name || "N/A"}
              </div>
              <div>
                <strong>Email:</strong> {user.email || "N/A"}
              </div>
              <div>
                <strong>Role:</strong>{" "}
                <span className="text-indigo-600 font-semibold">
                  {user.role || "N/A"}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Buttons */}
        <motion.div
          className="mt-8 flex justify-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {isEditing ? (
            <>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleUpdate}
                className="px-4 py-2 bg-green-500 text-white rounded-lg shadow hover:bg-green-600 transition"
              >
                Save
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-gray-400 text-white rounded-lg shadow hover:bg-gray-500 transition"
              >
                Cancel
              </motion.button>
            </>
          ) : (
            <>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-indigo-500 text-white rounded-lg shadow hover:bg-indigo-600 transition"
                onClick={() => setIsEditing(true)}
              >
                Edit Profile
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-red-500 text-white rounded-lg shadow hover:bg-red-600 transition"
                onClick={handleDelete}
              >
                Delete Account
              </motion.button>
            </>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ProfilePage;
