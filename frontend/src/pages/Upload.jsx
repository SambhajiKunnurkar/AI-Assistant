import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { UploadCloud, FileCheck2, Loader2, ArrowRight, Sparkles } from "lucide-react";
import axiosClient from "../api/axiosClient";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setResult(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please choose a PDF or image file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    try {
      const res = await axiosClient.post("/documents/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data);
      toast.success("Document processed & indexed into FAISS!");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/90 dark:bg-[#111C18]/90 border border-stone-200/80 dark:border-emerald-900/50 rounded-3xl p-8 shadow-sm"
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>PDF & EasyOCR Ingestion</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white">
          Upload Research Document
        </h1>
        <p className="text-sm text-stone-500 dark:text-stone-400 mt-1 mb-6">
          Supported formats: <strong>PDF, PNG, JPG, JPEG</strong>. Text is extracted, chunked by page, and embedded into your vector database.
        </p>

        <form onSubmit={handleUpload} className="space-y-6">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-stone-300 dark:border-emerald-800/70 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-2xl p-10 cursor-pointer bg-stone-50/60 dark:bg-[#0B1210]/50 transition">
            <UploadCloud className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mb-3" />
            <span className="text-sm font-semibold text-stone-800 dark:text-stone-200">
              {file ? file.name : "Click to select a PDF or Image"}
            </span>
            <span className="text-xs text-stone-400 mt-1">
              {file ? `${(file.size / 1024).toFixed(1)} KB` : "PDF, PNG, JPG or JPEG"}
            </span>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={!file || uploading}
            className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Extracting Text & Building Embeddings...</span>
              </>
            ) : (
              <>
                <span>Upload & Index Document</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </form>

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50"
          >
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 font-bold mb-1">
              <FileCheck2 className="w-5 h-5" />
              <span>{result.message}</span>
            </div>
            <p className="text-xs text-emerald-700 dark:text-emerald-300 mb-4">
              Vector Chunks Indexed: <strong>{result.chunks_created}</strong>
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => navigate("/chat")}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
              >
                Ask Questions Now
              </button>
              <button
                onClick={() => navigate("/dashboard")}
                className="px-4 py-2 rounded-xl bg-white dark:bg-[#111C18] border border-stone-200 dark:border-emerald-800 text-xs font-semibold"
              >
                Back to Dashboard
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}