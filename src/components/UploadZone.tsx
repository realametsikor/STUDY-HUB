import React, { useState, useRef } from "react";
import { Upload, FileText, Clipboard, Sparkles, Loader2, ArrowRight, AlertCircle, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

interface UploadZoneProps {
  onGenerate: (params: { text?: string; fileData?: string; fileName?: string; mimeType?: string }) => void;
  isLoading: boolean;
  statusMessage: string;
}

export default function UploadZone({ onGenerate, isLoading, statusMessage }: UploadZoneProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "paste">("upload");
  const [pastedText, setPastedText] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const validTypes = [
      "application/pdf",
      "text/plain",
      "text/markdown",
      "image/png",
      "image/jpeg",
      "image/jpg"
    ];
    
    setError(null);

    if (!validTypes.includes(file.type) && !file.name.endsWith(".txt") && !file.name.endsWith(".md")) {
      setError("Please upload a PDF, a text document (.txt/.md), or an image (JPEG/PNG) of slide captures.");
      return;
    }

    if (file.size > 20 * 1024 * 1024) { // 20MB limit
      setError("File size exceeds 20MB limit. Please upload a smaller document.");
      return;
    }

    setSelectedFile(file);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const clearFile = () => {
    setSelectedFile(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (activeTab === "paste") {
      if (!pastedText.trim()) {
        setError("Please paste some lecture slide notes or document text first.");
        return;
      }
      onGenerate({ text: pastedText });
    } else {
      if (!selectedFile) {
        setError("Please select or drop a lecture document (PDF/TXT) to begin.");
        return;
      }

      // Convert file to base64
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result as string;
        onGenerate({
          fileData: base64String,
          fileName: selectedFile.name,
          mimeType: selectedFile.type || "application/octet-stream"
        });
      };
      reader.onerror = () => {
        setError("Failed to read file. Please try again.");
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  return (
    <div id="upload-container" className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/40 p-6 md:p-8 max-w-2xl mx-auto">
      {/* Navigation tabs */}
      <div className="flex border-b border-slate-100 mb-6">
        <button
          id="tab-upload"
          onClick={() => { setActiveTab("upload"); setError(null); }}
          className={`flex-1 pb-3 text-center text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === "upload"
              ? "border-indigo-600 text-indigo-600 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <Upload className="w-4 h-4" />
            Upload Slides or PDF
          </div>
        </button>
        <button
          id="tab-paste"
          onClick={() => { setActiveTab("paste"); setError(null); }}
          className={`flex-1 pb-3 text-center text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === "paste"
              ? "border-indigo-600 text-indigo-600 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <Clipboard className="w-4 h-4" />
            Paste Slide Text
          </div>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {activeTab === "upload" ? (
          <div
            id="drag-drop-area"
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={!selectedFile ? triggerFileSelect : undefined}
            className={`relative rounded-2xl border-2 border-dashed p-8 text-center transition-all flex flex-col items-center justify-center cursor-pointer min-h-[220px] ${
              dragActive
                ? "border-indigo-500 bg-indigo-50/30"
                : selectedFile
                ? "border-emerald-200 bg-emerald-50/10"
                : "border-slate-200 hover:border-indigo-400 hover:bg-slate-50/30"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileInputChange}
              accept=".pdf,.txt,.md,image/png,image/jpeg,image/jpg"
              className="hidden"
            />

            {!selectedFile ? (
              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-base font-semibold text-slate-700">
                    Drag & drop your slides, PDF, or images here
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Supports PDF, TXT, MD, or images (Max 20MB)
                  </p>
                </div>
                <button
                  type="button"
                  id="browse-files-btn"
                  className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-medium rounded-xl text-sm transition-colors shadow-sm cursor-pointer"
                >
                  Browse Files
                </button>
              </div>
            ) : (
              <div className="space-y-4 w-full max-w-md">
                <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-center justify-between text-left">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileText className="w-5 h-5 text-indigo-500 shrink-0" />
                    <div className="truncate">
                      <p className="text-sm font-semibold text-slate-700 truncate">{selectedFile.name}</p>
                      <p className="text-xs text-slate-400">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    id="clear-file-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearFile();
                    }}
                    className="text-xs font-semibold text-slate-400 hover:text-rose-600 px-2 py-1 bg-white hover:bg-rose-50 border border-slate-100 hover:border-rose-100 rounded-lg transition-all cursor-pointer"
                  >
                    Change File
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <label htmlFor="pasted-text-input" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              Lecture Slides / PDF Text
            </label>
            <textarea
              id="pasted-text-input"
              rows={8}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste course slides transcript, syllabus points, study outlines, or assignment instructions here..."
              className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-50/50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-2xl text-slate-700 placeholder-slate-400 outline-none transition-all text-sm resize-none"
            />
          </div>
        )}

        {error && (
          <div id="upload-error" className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div id="loading-indicator" className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-5 text-center space-y-4 animate-pulse">
            <div className="flex items-center justify-center gap-3 text-indigo-600 font-semibold text-sm">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Analyzing material with Gemini...</span>
            </div>
            <p className="text-xs text-indigo-500 leading-relaxed font-medium">
              {statusMessage || "Reading, structuralizing key themes, creating quizzes and synthesizing audio notes."}
            </p>
          </div>
        ) : (
          <button
            type="submit"
            id="generate-hub-btn"
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200/50 flex items-center justify-center gap-2 group transition-all duration-300 transform active:scale-[0.99] cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
            <span>Synthesize Study Companion</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        )}
      </form>
    </div>
  );
}
