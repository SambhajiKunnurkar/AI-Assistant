import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Moon, Sun, LogOut, Sparkles } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { darkMode, toggleDarkMode } = useTheme();
  const { isAuthenticated, logoutUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  const navLinks = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/upload", label: "Upload" },
    { to: "/chat", label: "AI Chat" },
    { to: "/history", label: "History" },
    { to: "/profile", label: "Profile" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/80 dark:border-emerald-950/80 bg-[#FAF8F5]/80 dark:bg-[#0B1210]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-500 dark:to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-lg text-stone-900 dark:text-stone-100">
            AI<span className="text-emerald-600 dark:text-emerald-400"> Research</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <nav className="hidden md:flex items-center gap-1 bg-stone-200/50 dark:bg-emerald-950/40 p-1 rounded-xl border border-stone-200/60 dark:border-emerald-900/40">
              {navLinks.map((link) => {
                const active = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`relative px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? "text-emerald-900 dark:text-emerald-100"
                        : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="navbar-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 bg-white dark:bg-emerald-900/60 rounded-lg shadow-sm border border-stone-200/50 dark:border-emerald-700/40"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            className="p-2.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-white/70 dark:bg-emerald-950/30 hover:bg-stone-100 dark:hover:bg-emerald-900/40 transition"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-stone-700" />
            )}
          </motion.button>

          {isAuthenticated ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-50/80 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 border border-rose-200/60 dark:border-rose-900/40 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </motion.button>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20 transition"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}