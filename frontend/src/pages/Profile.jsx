import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { UserCheck, Mail, FileText, MessageSquare, Shield } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(user);
  const [stats, setStats] = useState({ docs: 0, chats: 0 });

  useEffect(() => {
    Promise.all([
      axiosClient.get("/me"),
      axiosClient.get("/documents"),
      axiosClient.get("/chat/history"),
    ])
      .then(([meRes, docsRes, chatRes]) => {
        setProfile(meRes.data);
        setStats({ docs: docsRes.data.length, chats: chatRes.data.length });
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-[#111C18] border border-stone-200/80 dark:border-emerald-900/50 rounded-3xl p-8 shadow-sm"
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center text-2xl font-extrabold shadow-md">
            {profile?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900 dark:text-white">
              {profile?.name}
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400 flex items-center gap-1.5 mt-0.5">
              <Mail className="w-4 h-4" />
              <span>{profile?.email}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 my-6">
          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-[#0B1210]/70 border border-stone-200/70 dark:border-emerald-950/70">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-1">
              <FileText className="w-4 h-4" />
              <span>Indexed Documents</span>
            </div>
            <p className="text-2xl font-extrabold text-stone-900 dark:text-white">{stats.docs}</p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-[#0B1210]/70 border border-stone-200/70 dark:border-emerald-950/70">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-1">
              <MessageSquare className="w-4 h-4" />
              <span>Saved AI Queries</span>
            </div>
            <p className="text-2xl font-extrabold text-stone-900 dark:text-white">{stats.chats}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 font-semibold text-emerald-900 dark:text-emerald-200">
            <UserCheck className="w-4 h-4" /> Account Status: Active
          </span>
          <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
            <Shield className="w-3.5 h-3.5" /> JWT Protected
          </span>
        </div>
      </motion.div>
    </div>
  );
}