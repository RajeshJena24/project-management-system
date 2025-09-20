import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/authContext";

const Sidebar = () => {
  const location = useLocation();
  const { authUser } = useAuth();

  const navItems =
    authUser?.role === "developer"
      ? [
          { name: "Assigned Projects", path: "/projects" },
          { name: "My Tasks", path: "/tasks" },
        ]
      : authUser?.role === "project-manager"
      ? [
          { name: "My Projects", path: "/projects" },
          { name: "My Tasks", path: "/tasks" },
        ]
      : authUser?.role === "admin"
      ? [
          { name: "All Projects", path: "/allprojects" },
          { name: "All Users", path: "/users" },
        ]
      : [];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="w-64 h-screen mt-20 ml-2 bg-gray-100 border-r border-gray-300 rounded-xl text-black font-semibold flex flex-col justify-between fixed top-1 left-0 shadow-md">
      <nav className="mt-6 flex flex-col space-y-3 px-4">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`px-4 py-3 rounded-lg text-2xl transition-all duration-200 ease-in-out transform 
              ${
                isActive(item.path)
                  ? "bg-gray-700 text-white scale-[1.02] shadow-sm"
                  : "hover:bg-gray-200 hover:scale-[1.02]"
              }`}
          >
            {item.name}
          </Link>
        ))}
      </nav>

      {/* Footer Section for User Info or Logo */}
      <div className="px-4 py-3 text-sm text-gray-600 border-t border-gray-300">
        {authUser ? (
          <p className="truncate">👋 {authUser.username}</p>
        ) : (
          <p>Not Logged In</p>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
