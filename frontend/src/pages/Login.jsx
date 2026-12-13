import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { ArrowRight, Loader2, Sparkles, ShieldCheck } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await axiosClient.post("/login", data);
      loginUser(res.data.access_token, res.data.user);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      const msg = err.response?.data?.detail || "Invalid email or password";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 overflow-hidden">
      {/* Ambient Mood-Refreshing Background Orbs */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-300/25 dark:bg-emerald-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-200/35 dark:bg-teal-600/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative w-full max-w-md bg-white/90 dark:bg-[#111C18]/90 backdrop-blur-xl border border-stone-200/80 dark:border-emerald-900/50 rounded-3xl shadow-xl shadow-stone-200/40 dark:shadow-black/40 p-8 sm:p-10"
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50 mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Calm, Focused Document Intelligence</span>
        </div>

        <h1 className="text-3xl font-extrabold text-stone-900 dark:text-white mb-2">
          Welcome back
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400 mb-7">
          Step back into your research workspace and explore your documents.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              {...register("email", { required: "Email is required" })}
              className="w-full px-4 py-3 rounded-xl border border-stone-300/90 dark:border-emerald-900/70 bg-stone-50/50 dark:bg-[#0B1210]/70 focus:bg-white dark:focus:bg-[#0B1210] focus:outline-none focus:ring-2 focus:ring-emerald-500/70 transition"
            />
            {errors.email && <p className="text-xs text-rose-500 mt-1.5">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              {...register("password", { required: "Password is required" })}
              className="w-full px-4 py-3 rounded-xl border border-stone-300/90 dark:border-emerald-900/70 bg-stone-50/50 dark:bg-[#0B1210]/70 focus:bg-white dark:focus:bg-[#0B1210] focus:outline-none focus:ring-2 focus:ring-emerald-500/70 transition"
            />
            {errors.password && <p className="text-xs text-rose-500 mt-1.5">{errors.password.message}</p>}
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>Enter Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </form>

        <div className="mt-6 pt-6 border-t border-stone-200/70 dark:border-emerald-950/70 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            JWT Encrypted
          </span>
          <span>
            New here?{" "}
            <Link to="/register" className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline">
              Create an account
            </Link>
          </span>
        </div>
      </motion.div>
    </div>
  );
}