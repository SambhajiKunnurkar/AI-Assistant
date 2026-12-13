import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Send,
  Loader2,
  Sparkles,
  BookOpen,
  Gauge,
  Tag,
  FileText,
  User,
} from "lucide-react";
import axiosClient from "../api/axiosClient";

export default function Chat() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState("");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    axiosClient
      .get("/documents")
      .then((res) => setDocuments(res.data))
      .catch(() => {});
  }, []);

  const handleAsk = async (e) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    const userMsg = { role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion("");
    setLoading(true);

    try {
      const payload = {
        question: trimmed,
        document_id: selectedDocId ? Number(selectedDocId) : null,
      };
      const res = await axiosClient.post("/chat", payload);
      setMessages((prev) => [...prev, { role: "assistant", data: res.data }]);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to generate answer");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Top Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/80 dark:bg-[#111C18]/80 border border-stone-200/80 dark:border-emerald-900/50 rounded-2xl p-4 mb-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h1 className="font-bold text-stone-900 dark:text-white">RAG Research Assistant</h1>
        </div>

        <select
          value={selectedDocId}
          onChange={(e) => setSelectedDocId(e.target.value)}
          className="px-3.5 py-2 rounded-xl text-xs font-medium bg-stone-50 dark:bg-[#0B1210] border border-stone-200 dark:border-emerald-900/70 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">Search Across All Uploaded Documents</option>
          {documents.map((doc) => (
            <option key={doc.id} value={doc.id}>
              Only: {doc.filename}
            </option>
          ))}
        </select>
      </div>

      {/* Conversation Area */}
      <div className="flex-1 space-y-6 mb-6">
        {messages.length === 0 && (
          <div className="text-center py-16 px-4 bg-white/50 dark:bg-[#111C18]/50 border border-dashed border-stone-300 dark:border-emerald-900/60 rounded-3xl">
            <BookOpen className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-stone-800 dark:text-stone-100">
              Ask anything about your documents
            </h2>
            <p className="text-sm text-stone-500 dark:text-stone-400 max-w-md mx-auto mt-1">
              Every answer includes a confidence score, cited page numbers, and extracted keywords grounded in your files.
            </p>
          </div>
        )}

        {messages.map((msg, idx) =>
          msg.role === "user" ? (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-end"
            >
              <div className="max-w-xl flex items-start gap-2.5 bg-emerald-600 text-white rounded-2xl rounded-tr-sm px-5 py-3.5 shadow-sm">
                <p className="text-sm leading-relaxed">{msg.text}</p>
                <User className="w-4 h-4 shrink-0 mt-0.5 opacity-80" />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#111C18] border border-stone-200/80 dark:border-emerald-900/50 rounded-3xl p-6 shadow-sm space-y-4"
            >
              {/* Confidence & Source Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50">
                  <Gauge className="w-3.5 h-3.5" />
                  Confidence: {msg.data.confidence}%
                </span>

                {msg.data.source_pages?.length > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/40">
                    <BookOpen className="w-3.5 h-3.5" />
                    Pages: {msg.data.source_pages.join(", ")}
                  </span>
                )}

                {msg.data.sources?.map((src, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium bg-stone-100 dark:bg-emerald-950/40 text-stone-600 dark:text-stone-300"
                  >
                    <FileText className="w-3 h-3" />
                    {src}
                  </span>
                ))}
              </div>

              {/* Detailed Answer */}
              <div className="text-sm sm:text-base text-stone-800 dark:text-stone-100 leading-relaxed whitespace-pre-line">
                {msg.data.answer}
              </div>

              {/* Takeaway Summary Box */}
              {msg.data.summary && (
                <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-[#0B1210]/70 border border-stone-200/70 dark:border-emerald-950/70 text-xs text-stone-600 dark:text-stone-300">
                  <strong className="text-stone-800 dark:text-emerald-300">Summary: </strong>
                  {msg.data.summary}
                </div>
              )}

              {/* Keywords */}
              {msg.data.keywords?.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <Tag className="w-3.5 h-3.5 text-stone-400 mr-1" />
                  {msg.data.keywords.map((kw, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50/70 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          )
        )}

        {loading && (
          <div className="flex items-center gap-2.5 text-sm text-emerald-700 dark:text-emerald-300 p-4">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Searching FAISS vectors & generating structured answer...</span>
          </div>
        )}
      </div>

      {/* Prompt Input Bar */}
      <form
        onSubmit={handleAsk}
        className="sticky bottom-4 flex items-center gap-2 bg-white dark:bg-[#111C18] border border-stone-300/90 dark:border-emerald-800/70 rounded-2xl p-2 shadow-lg"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about your uploaded PDFs or images..."
          className="flex-1 px-3.5 py-2.5 bg-transparent text-sm focus:outline-none"
        />
        <motion.button
          whileTap={{ scale: 0.95 }}
          type="submit"
          disabled={!question.trim() || loading}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
        >
          <span>Ask</span>
          <Send className="w-4 h-4" />
        </motion.button>
      </form>
    </div>
  );
}