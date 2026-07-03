import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import Home from "./pages/Home";
import CourseDetail from "./pages/CourseDetail";
import DocumentDetail from "./pages/DocumentDetail";
import UploadForm from "./pages/Upload";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#fafafa] font-sans selection:bg-indigo-100 selection:text-indigo-900 flex flex-col">
        {/* Top Navigation */}
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-sm shadow-indigo-200 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-display font-bold text-xl text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">StudyHub</span>
            </Link>
            
            <div className="flex items-center gap-6">
              <Link to="/" className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors hidden sm:block">
                Browse Courses
              </Link>
              <Link to="/upload" className="text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg shadow-sm transition-colors">
                Upload
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/courses/:courseId" element={<CourseDetail />} />
            <Route path="/documents/:documentId" element={<DocumentDetail />} />
            <Route path="/upload" element={<UploadForm />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

