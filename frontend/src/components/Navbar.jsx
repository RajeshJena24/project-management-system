import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/authContext";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Navbar = () => {
  const { authUser, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <motion.nav
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 bg-white shadow-md my-3 mx-3 rounded-xl"
    >
      <div className="w-full flex justify-between items-center h-16 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex-shrink-0"
        >
          <Link
            to="/"
            className="text-xl font-bold text-indigo-600 hover:text-indigo-500 transition-colors"
          >
            FlowMaster
          </Link>
        </motion.div>

        {/* Desktop Menu */}
        <div className="hidden sm:flex items-center space-x-6 font-medium">
          {!authUser ? (
            <>
              <motion.div whileHover={{ scale: 1.1 }}>
                <Link
                  to="/"
                  className="text-gray-700 hover:text-indigo-600 transition-colors"
                >
                  About
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }}>
                <Link
                  to="/login"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors"
                >
                  Login
                </Link>
              </motion.div>
            </>
          ) : (
            <>
              <motion.div whileHover={{ scale: 1.1 }}>
                <Link
                  to="/"
                  className="text-gray-700 hover:text-indigo-600 transition-colors"
                >
                  Dashboard
                </Link>
              </motion.div>

              {/* Profile */}
              <motion.div whileHover={{ scale: 1.05 }}>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-indigo-50 transition-colors"
                >
                  <motion.img
                    src={authUser.avatar || "https://via.placeholder.com/40"}
                    alt="profile"
                    className="w-10 h-10 rounded-full border-2 border-indigo-200 object-cover"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  />
                  <span className="text-gray-800 font-semibold text-sm">
                    Welcome, {authUser.name || "User"}
                  </span>
                </Link>
              </motion.div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={logout}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-400 transition-colors"
              >
                Logout
              </motion.button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="sm:hidden flex items-center">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-gray-800 hover:text-indigo-600 transition-colors"
          >
            {menuOpen ? <X size={28} /> : <Menu size={28} />}
          </motion.button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="sm:hidden bg-white shadow-md border-t overflow-hidden"
          >
            <div className="flex flex-col px-4 py-3 space-y-2">
              {!authUser ? (
                <>
                  <motion.div whileHover={{ x: 5 }}>
                    <Link
                      to="/"
                      className="text-gray-700 hover:text-indigo-600 transition-colors"
                      onClick={() => setMenuOpen(false)}
                    >
                      About
                    </Link>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }}>
                    <Link
                      to="/login"
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors"
                      onClick={() => setMenuOpen(false)}
                    >
                      Login
                    </Link>
                  </motion.div>
                </>
              ) : (
                <>
                  <motion.div whileHover={{ x: 5 }}>
                    <Link
                      to="/"
                      className="text-gray-700 hover:text-indigo-600 transition-colors"
                      onClick={() => setMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.05 }}>
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-indigo-50 transition-colors"
                      onClick={() => setMenuOpen(false)}
                    >
                      <img
                        src={authUser.avatar || "https://via.placeholder.com/40"}
                        alt="profile"
                        className="w-8 h-8 rounded-full border-2 border-indigo-200 object-cover"
                      />
                      <span className="text-gray-800 font-bold text-2xl">
                        Welcome, {authUser.name || "User"}
                      </span>

                    </Link>
                  </motion.div>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-400 transition-colors"
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                  >
                    Logout
                  </motion.button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
