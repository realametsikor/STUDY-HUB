import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { collection, addDoc, serverTimestamp, getDocs, doc, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Course } from "../types";
import { ArrowLeft, Upload, FileText, Loader2, Sparkles } from "lucide-react";

export default function UploadForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialCourseId = searchParams.get("courseId") || "";

  const [courses, setCourses] = useState<Course[]>([]);
  const [courseSelection, setCourseSelection] = useState<"existing" | "new">("existing");
  const [courseId, setCourseId] = useState(initialCourseId);
  const [newCourseCode, setNewCourseCode] = useState("");
  const [newCourseName, setNewCourseName] = useState("");
  
  const [docTitle, setDocTitle] = useState("");
  const [docType, setDocType] = useState<"past_questions" | "slides" | "notes">("slides");
  const [docContent, setDocContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingCourses, setFetchingCourses] = useState(true);

  useEffect(() => {
    async function fetchCourses() {
      try {
        const querySnapshot = await getDocs(collection(db, "courses"));
        const courseData = querySnapshot.docs.map((d) => ({
          id: d.id,
          ...d.data()
        })) as Course[];
        setCourses(courseData);
        if (courseData.length === 0) setCourseSelection("new");
      } finally {
        setFetchingCourses(false);
      }
    }
    fetchCourses();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docContent.trim()) return;

    setLoading(true);
    try {
      let finalCourseId = courseId;
      
      // If creating new course
      if (courseSelection === "new") {
        if (!newCourseCode || !newCourseName) throw new Error("Course code and name required");
        finalCourseId = newCourseCode.toUpperCase().replace(/\s+/g, '-');
        
        await setDoc(doc(db, "courses", finalCourseId), {
          code: newCourseCode.toUpperCase(),
          name: newCourseName,
          createdAt: serverTimestamp()
        });
      } else {
        if (!finalCourseId) throw new Error("Select a course");
      }

      // Add document
      const docRef = await addDoc(collection(db, "documents"), {
        courseId: finalCourseId,
        title: docTitle,
        type: docType,
        textContent: docContent,
        uploadedAt: serverTimestamp(),
        hasSummary: false,
        hasFlashcards: false,
        hasQuiz: false,
        hasAudio: false
      });

      // Redirect to the newly created document
      navigate(`/documents/${docRef.id}`);

    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to upload");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <Link to={initialCourseId ? `/courses/${initialCourseId}` : "/"} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/50 p-8 md:p-10">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-slate-800">Upload Material</h1>
            <p className="text-sm text-slate-500">Contribute to the UG shared library</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Course Selection */}
          <div className="space-y-4">
            <label className="block text-sm font-bold text-slate-700">Course</label>
            <div className="flex bg-slate-50 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setCourseSelection("existing")}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${courseSelection === "existing" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                Existing Course
              </button>
              <button
                type="button"
                onClick={() => setCourseSelection("new")}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${courseSelection === "new" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                New Course
              </button>
            </div>

            {courseSelection === "existing" ? (
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-sm outline-none"
                required
                disabled={fetchingCourses}
              >
                <option value="" disabled>Select a course...</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
              </select>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Code (e.g. CSCI 101)"
                  value={newCourseCode}
                  onChange={(e) => setNewCourseCode(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-sm outline-none"
                  required
                />
                <input
                  type="text"
                  placeholder="Full Name (e.g. Intro to CS)"
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-sm outline-none"
                  required
                />
              </div>
            )}
          </div>

          {/* Document Details */}
          <div className="space-y-4">
            <label className="block text-sm font-bold text-slate-700">Document Title</label>
            <input
              type="text"
              placeholder="e.g. Midterm 2024 Past Questions"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-sm outline-none"
              required
            />
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-bold text-slate-700">Material Type</label>
            <div className="grid grid-cols-3 gap-3">
              {(["past_questions", "slides", "notes"] as const).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setDocType(type)}
                  className={`py-3 text-xs font-bold uppercase tracking-wider rounded-xl border-2 transition-all ${
                    docType === type 
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700" 
                      : "border-slate-100 bg-white text-slate-500 hover:border-slate-200"
                  }`}
                >
                  {type.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-bold text-slate-700">Content</label>
            <textarea
              rows={8}
              placeholder="Paste the text content of your notes, slides transcript, or past questions here..."
              value={docContent}
              onChange={(e) => setDocContent(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-sm outline-none resize-none"
              required
            />
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              We currently accept pasted text. The AI will extract and structure this content for others.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-all active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Uploading...</>
            ) : (
              <><Upload className="w-5 h-5" /> Share Material</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
