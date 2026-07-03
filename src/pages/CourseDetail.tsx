import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Course, DocumentModel } from "../types";
import { Loader2, FileText, ArrowLeft, Clock, Plus, Sparkles } from "lucide-react";

export default function CourseDetail() {
  const { courseId } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [documents, setDocuments] = useState<DocumentModel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!courseId) return;
      try {
        const courseDoc = await getDoc(doc(db, "courses", courseId));
        if (courseDoc.exists()) {
          setCourse({ id: courseDoc.id, ...courseDoc.data() } as Course);
        }

        const q = query(collection(db, "documents"), where("courseId", "==", courseId));
        const querySnapshot = await getDocs(q);
        const docsData = querySnapshot.docs.map((d) => ({
          id: d.id,
          ...d.data()
        })) as DocumentModel[];
        setDocuments(docsData);
      } catch (err) {
        console.error("Failed to fetch course detail", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [courseId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-slate-800">Course not found</h2>
        <Link to="/" className="text-indigo-600 mt-4 inline-block">&larr; Back to home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Browse Courses
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-extrabold font-display text-slate-900 tracking-tight mb-2">
            {course.code}
          </h1>
          <p className="text-lg text-slate-500">{course.name}</p>
        </div>
        <Link
          to={`/upload?courseId=${course.id}`}
          className="inline-flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all active:scale-95 whitespace-nowrap"
        >
          <Plus className="w-5 h-5" />
          Contribute Material
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {documents.map((doc) => (
          <Link
            key={doc.id}
            to={`/documents/${doc.id}`}
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-slate-100 text-slate-500 rounded-md">
                {doc.type.replace('_', ' ')}
              </span>
            </div>
            
            <h3 className="text-lg font-bold text-slate-800 leading-tight mb-4 group-hover:text-indigo-600 transition-colors">
              {doc.title}
            </h3>

            <div className="flex flex-wrap gap-2 mt-auto">
              {(doc.hasSummary || doc.hasFlashcards || doc.hasQuiz || doc.hasAudio) ? (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md mr-1">
                    <Sparkles className="w-3.5 h-3.5" /> AI
                  </div>
                  {doc.hasSummary && <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">Summary</span>}
                  {doc.hasFlashcards && <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">Flashcards</span>}
                  {doc.hasQuiz && <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">Quiz</span>}
                  {doc.hasAudio && <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">Audio</span>}
                </>
              ) : (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-50 px-2 py-1 rounded-md">
                  No AI Data Yet
                </div>
              )}
            </div>
          </Link>
        ))}
        {documents.length === 0 && (
          <div className="col-span-full text-center py-16 bg-slate-50 rounded-3xl border border-slate-100">
            <p className="text-slate-500 font-medium">No materials shared for this course yet.</p>
            <Link to={`/upload?courseId=${course.id}`} className="text-indigo-600 font-bold mt-2 inline-block">Be the first to upload</Link>
          </div>
        )}
      </div>
    </div>
  );
}
