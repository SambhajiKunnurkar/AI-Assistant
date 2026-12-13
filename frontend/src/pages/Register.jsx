import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { ArrowRight, Loader2, Leaf } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await axiosClient.post("/register", data);
      loginUser(res.data.access_token, res.data.user);
      toast.success("Workspace ready! Welcome aboard.");
      navigate("/dashboard");
    } catch (err) {
      const msg =
        err.response?.data?.email?.[0] ||
        err.response?.data?.detail ||
        "Registration failed. Please try again.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-300/25 dark:bg-emerald-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-amber-200/35 dark:bg-teal-600/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative w-full max-w-md bg-white/90 dark:bg-[#111C18]/90 backdrop-blur-xl border border-stone-200/80 dark:border-emerald-900/50 rounded-3xl shadow-xl shadow-stone-200/40 dark:shadow-black/40 p-8 sm:p-10"
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50 mb-4">
          <Leaf className="w-3.5 h-3.5" />
          <span>Start Your Research Hub</span>
        </div>

        <h1 className="text-3xl font-extrabold text-stone-900 dark:text-white mb-2">
          Create your account
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400 mb-7">
          Upload PDFs & images, extract insights with OCR, and chat with citations.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Sambhaji"
              {...register("name", {
                required: "Name is required",
                minLength: { value: 2, message: "At least 2 characters" },
              })}
              className="w-full px-4 py-3 rounded-xl border border-stone-300/90 dark:border-emerald-900/70 bg-stone-50/50 dark:bg-[#0B1210]/70 focus:bg-white dark:focus:bg-[#0B1210] focus:outline-none focus:ring-2 focus:ring-emerald-500/70 transition"
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
          </div>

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
            {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
              Password
            </label>
            <input
              type="password"
              placeholder="Minimum 6 characters"
              {...register("password", {
                required: "Password is required",
                minLength: { value: 6, message: "Minimum 6 characters" },
              })}
              className="w-full px-4 py-3 rounded-xl border border-stone-300/90 dark:border-emerald-900/70 bg-stone-50/50 dark:bg-[#0B1210]/70 focus:bg-white dark:focus:bg-[#0B1210] focus:outline-none focus:ring-2 focus:ring-emerald-500/70 transition"
            />
            {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password.message}</p>}
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition disabled:opacity-60 mt-2"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </form>

        <p className="text-sm text-center text-stone-500 dark:text-stone-400 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}