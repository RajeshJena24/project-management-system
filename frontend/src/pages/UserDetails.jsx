import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import { toast } from 'react-toastify';
import { FaUser } from "react-icons/fa";
import { motion } from "framer-motion";

const UserDetails = () => {
  const [userData, setUserData] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axiosInstance(`auth/user/${id}`, { withCredentials: true });
        setUserData(res.data.userData || res.data);
      } catch (error) {
        console.log("Error in User Details: ", error.message);
        toast.error("Error fetching user");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [id]);

  if (loading) return <p className="text-center mt-5">Loading...</p>;
  if (!userData) {
    return <p className="text-center mt-5">User Not Found...</p>;
  }

  const { user, projects } = userData;

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Back Button */}
      <motion.button
        whileHover={{ scale: 1.05, backgroundColor: "#e0e7ff" }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate(-1)}
        className="mb-4 px-4 py-2 bg-indigo-100 text-indigo-700 font-semibold rounded-lg shadow-sm hover:bg-indigo-200 transition-colors"
      >
        ⬅ Back
      </motion.button>

      {/* User Card */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="bg-gradient-to-r from-indigo-100 via-white to-indigo-50 shadow-xl rounded-2xl p-6 mb-6 flex flex-col items-center"
      >
        {/* Avatar */}
        {user.avatar ? (
          <motion.img
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3 }}
            src={user.avatar}
            alt={user.name}
            className="w-24 h-24 rounded-full object-cover shadow-md mb-4"
          />
        ) : (
          <FaUser className="w-24 h-24 text-gray-400 mb-4" />
        )}

        {/* User Info */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800">👤 {user.name}</h2>
          <p className="text-gray-600"><span className='font-bold'>Email:</span> {user.email}</p>
          <p className="text-sm text-indigo-600 font-semibold mt-1">
            Role: {user.role}
          </p>
        </div>
      </motion.div>

      {/* Projects Section */}
      {projects.length === 0 ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-gray-500 italic"
        >
          No Project Assigned
        </motion.p>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="py-4"
        >
          <h2 className="font-semibold text-lg mb-3 text-indigo-700">📂 Projects</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((project, index) => (
              <motion.div
                key={project._id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ scale: 1.02, boxShadow: "0px 4px 15px rgba(0,0,0,0.1)" }}
                className="border border-indigo-200 rounded-xl p-4 bg-white shadow-sm hover:bg-indigo-50"
              >
                <h4 className="font-medium text-gray-800">📌 {project.name}</h4>
                <p className="text-gray-600 text-sm mt-1">{project.description}</p>
                <p
                  className={`mt-2 text-sm font-semibold ${
                    project.status === "Completed"
                      ? "text-green-600"
                      : project.status === "In Progress"
                      ? "text-yellow-600"
                      : "text-red-600"
                  }`}
                >
                  Status: {project.status}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default UserDetails;
