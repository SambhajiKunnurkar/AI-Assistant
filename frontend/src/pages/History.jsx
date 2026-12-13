import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Clock, MessageSquare, Loader2 } from "lucide-react";
import axiosClient from "../api/axiosClient";

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient
      .get("/chat/history")
      .then((res) => setHistory(res.data))
      .catch(() => toast.error("Failed to load chat history"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white">
          Conversation History
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
          All your previous research questions and AI answers stored in PostgreSQL.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-20 bg-white/60 dark:bg-[#111C18]/60 border border-dashed border-stone-300 dark:border-emerald-900/60 rounded-3xl">
          <MessageSquare className="w-10 h-10 text-stone-400 mx-auto mb-3" />
          <p className="text-sm text-stone-500 dark:text-stone-400">
            No conversations yet. Head over to AI Chat to ask your first question!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="bg-white dark:bg-[#111C18] border border-stone-200/80 dark:border-emerald-900/50 rounded-2xl p-6 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-stone-400 mb-2">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  Q: {item.question}
                </span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(item.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed whitespace-pre-line mt-3 pt-3 border-t border-stone-100 dark:border-emerald-950/70">
                {item.answer}
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}