import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  FileText,
  Image as ImageIcon,
  Search,
  Trash2,
  Sparkles,
  UploadCloud,
  MessageSquare,
  Loader2,
  X,
  CheckCircle2,
} from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Summary Modal State
  const [summaryLoadingId, setSummaryLoadingId] = useState(null);
  const [summaryData, setSummaryData] = useState(null);

  const fetchDocuments = async (query = "") => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/documents", {
        params: query ? { search: query } : {},
      });
      setDocuments(res.data);
    } catch {
      toast.error("Failed to load documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDocuments(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleDelete = async (doc) => {
    setDeletingId(doc.id);
    try {
      await axiosClient.delete(`/documents/${doc.id}`);
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      toast.success(`Deleted "${doc.filename}"`);
    } catch {
      toast.error("Could not delete document");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSummarize = async (doc) => {
    setSummaryLoadingId(doc.id);
    try {
      const res = await axiosClient.post("/summary", { document_id: doc.id });
      setSummaryData(res.data);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Summary generation failed");
    } finally {
      setSummaryLoadingId(null);
    }
  };

  const isImage = (filename) => /\.(png|jpg|jpeg)$/i.test(filename);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/80 dark:bg-[#111C18]/80 backdrop-blur border border-stone-200/80 dark:border-emerald-900/50 rounded-3xl p-7 mb-8 shadow-sm"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
            Research Workspace
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white">
            Welcome back, {user?.name || "Researcher"}
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
            Manage your indexed PDFs & OCR images, generate executive summaries, or start an AI chat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-md shadow-emerald-600/20 transition"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload File</span>
          </Link>
          <Link
            to="/chat"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200/80 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-stone-800 dark:text-emerald-200 border border-stone-200 dark:border-emerald-800/50 text-sm font-semibold transition"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Ask AI</span>
          </Link>
        </div>
      </motion.div>

      {/* Search & Stats Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search uploaded documents..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#111C18] border border-stone-200 dark:border-emerald-900/60 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/70"
          />
        </div>
        <div className="text-sm text-stone-500 dark:text-stone-400">
          Total Documents:{" "}
          <span className="font-semibold text-stone-900 dark:text-white">{documents.length}</span>
        </div>
      </div>

      {/* Document Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mb-3" />
          <p className="text-sm">Loading your knowledge base...</p>
        </div>
      ) : documents.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20 bg-white/60 dark:bg-[#111C18]/60 border border-dashed border-stone-300 dark:border-emerald-900/60 rounded-3xl"
        >
          <FileText className="w-12 h-12 text-stone-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-stone-800 dark:text-stone-200">
            No documents found
          </h3>
          <p className="text-sm text-stone-500 dark:text-stone-400 max-w-md mx-auto mt-1 mb-5">
            Upload a PDF paper, report, or scanned image to extract text and ask questions.
          </p>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload First Document</span>
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {documents.map((doc, idx) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="group bg-white dark:bg-[#111C18] border border-stone-200/80 dark:border-emerald-900/50 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    {isImage(doc.filename) ? (
                      <ImageIcon className="w-5 h-5" />
                    ) : (
                      <FileText className="w-5 h-5" />
                    )}
                  </div>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-emerald-950/60 text-stone-600 dark:text-emerald-300">
                    {isImage(doc.filename) ? "OCR Image" : "PDF Document"}
                  </span>
                </div>

                <h3 className="font-bold text-stone-900 dark:text-white line-clamp-1" title={doc.filename}>
                  {doc.filename}
                </h3>
                <p className="text-xs text-stone-400 mt-1">
                  Uploaded {new Date(doc.upload_date).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-2 mt-5 pt-4 border-t border-stone-100 dark:border-emerald-950/70">
                <button
                  onClick={() => handleSummarize(doc)}
                  disabled={summaryLoadingId === doc.id}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:hover:bg-emerald-900/70 text-emerald-700 dark:text-emerald-300 transition disabled:opacity-60"
                >
                  {summaryLoadingId === doc.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>AI Summary</span>
                </button>

                <button
                  onClick={() => handleDelete(doc)}
                  disabled={deletingId === doc.id}
                  aria-label="Delete document"
                  className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition disabled:opacity-50"
                >
                  {deletingId === doc.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Structured Document Summary Modal */}
      <AnimatePresence>
        {summaryData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSummaryData(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white dark:bg-[#111C18] border border-stone-200 dark:border-emerald-900/60 rounded-3xl p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
                    <Sparkles className="w-3.5 h-3.5" /> AI Structured Summary
                  </span>
                  <h2 className="text-xl font-extrabold text-stone-900 dark:text-white">
                    {summaryData.filename}
                  </h2>
                </div>
                <button
                  onClick={() => setSummaryData(null)}
                  className="p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-emerald-950/60"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-5 text-sm">
                <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40">
                  <h4 className="font-bold text-emerald-900 dark:text-emerald-200 mb-1">
                    Executive Summary
                  </h4>
                  <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
                    {summaryData.short_summary}
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-stone-900 dark:text-white mb-1.5">
                    Detailed Overview
                  </h4>
                  <p className="text-stone-600 dark:text-stone-300 leading-relaxed whitespace-pre-line">
                    {summaryData.detailed_summary}
                  </p>
                </div>

                {summaryData.key_points?.length > 0 && (
                  <div>
                    <h4 className="font-bold text-stone-900 dark:text-white mb-2">Key Takeaways</h4>
                    <ul className="space-y-2">
                      {summaryData.key_points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2 text-stone-700 dark:text-stone-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {summaryData.keywords?.length > 0 && (
                  <div>
                    <h4 className="font-bold text-stone-900 dark:text-white mb-2">Keywords</h4>
                    <div className="flex flex-wrap gap-2">
                      {summaryData.keywords.map((kw, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-full text-xs font-medium bg-stone-100 dark:bg-emerald-950/70 text-stone-700 dark:text-emerald-300 border border-stone-200 dark:border-emerald-800/50"
                        >
                          #{kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}