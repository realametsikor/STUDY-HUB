import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { DocumentModel, GeneratedContentModel } from "../types";
import { Loader2, ArrowLeft, Sparkles, BookOpen, Layers, CheckSquare, Headphones, FileText } from "lucide-react";
import SummaryView from "../components/SummaryView";
import FlashcardView from "../components/FlashcardView";
import QuizView from "../components/QuizView";
import AudioView from "../components/AudioView";

type TabType = "summary" | "flashcards" | "quiz" | "audio" | "original";

export default function DocumentDetail() {
  const { documentId } = useParams();
  const [documentModel, setDocumentModel] = useState<DocumentModel | null>(null);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContentModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("original");

  useEffect(() => {
    async function fetchData() {
      if (!documentId) return;
      try {
        const docRef = doc(db, "documents", documentId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setDocumentModel({ id: docSnap.id, ...docSnap.data() } as DocumentModel);
        }

        const genRef = doc(db, "generatedContent", documentId);
        const genSnap = await getDoc(genRef);
        if (genSnap.exists()) {
          setGeneratedContent({ id: genSnap.id, ...genSnap.data() } as GeneratedContentModel);
          if (docSnap.exists() && docSnap.data().hasSummary) {
            setActiveTab("summary");
          }
        }
      } catch (err) {
        console.error("Failed to fetch document", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [documentId]);

  const handleGenerate = async () => {
    if (!documentModel) return;
    setGenerating(true);
    
    try {
      const response = await fetch("/api/study/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: documentModel.textContent,
          fileName: documentModel.title
        }),
      });

      if (!response.ok) throw new Error("Generation failed");
      const data = await response.json();

      const newGenContent: GeneratedContentModel = {
        id: documentModel.id,
        summary: data.summary,
        flashcards: data.flashcards,
        quiz: data.quiz,
        audioScript: data.audioScript
      };

      // Save to Firestore
      await setDoc(doc(db, "generatedContent", documentModel.id), newGenContent);
      await updateDoc(doc(db, "documents", documentModel.id), {
        hasSummary: true,
        hasFlashcards: true,
        hasQuiz: true,
        hasAudio: false // Audio url not generated yet, just script
      });

      setGeneratedContent(newGenContent);
      setDocumentModel({ ...documentModel, hasSummary: true, hasFlashcards: true, hasQuiz: true });
      setActiveTab("summary");
    } catch (err) {
      console.error(err);
      alert("Failed to generate AI content.");
    } finally {
      setGenerating(false);
    }
  };

  const handleAudioGenerated = async (url: string) => {
    if (!documentModel || !generatedContent) return;
    try {
      await updateDoc(doc(db, "generatedContent", documentModel.id), { audioUrl: url });
      await updateDoc(doc(db, "documents", documentModel.id), { hasAudio: true });
      setGeneratedContent({ ...generatedContent, audioUrl: url });
      setDocumentModel({ ...documentModel, hasAudio: true });
    } catch (err) {
      console.error("Failed to save audio URL", err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!documentModel) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-slate-800">Document not found</h2>
        <Link to="/" className="text-indigo-600 mt-4 inline-block">&larr; Back to home</Link>
      </div>
    );
  }

  const hasAI = documentModel.hasSummary || documentModel.hasFlashcards || documentModel.hasQuiz;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <Link to={`/courses/${documentModel.courseId}`} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Course
      </Link>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-10 pb-10 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md">
              {documentModel.type.replace('_', ' ')}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold font-display text-slate-900 tracking-tight">
            {documentModel.title}
          </h1>
        </div>
        
        {!hasAI && (
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold rounded-xl shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generating ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Processing AI...</>
            ) : (
              <><Sparkles className="w-5 h-5" /> Generate AI Toolkit</>
            )}
          </button>
        )}
      </div>

      <div className="flex justify-center mb-10">
        <div className="inline-flex bg-white border border-slate-200 rounded-2xl p-1.5 shadow-sm overflow-x-auto max-w-full hide-scrollbar">
          <button
            onClick={() => setActiveTab("original")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap ${
              activeTab === "original" ? "bg-slate-100 text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
            }`}
          >
            <FileText className="w-4 h-4" /> Original Text
          </button>
          
          {hasAI && generatedContent?.summary && (
            <button
              onClick={() => setActiveTab("summary")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap ${
                activeTab === "summary" ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <BookOpen className="w-4 h-4" /> Summary
            </button>
          )}
          {hasAI && generatedContent?.flashcards && (
            <button
              onClick={() => setActiveTab("flashcards")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap ${
                activeTab === "flashcards" ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Layers className="w-4 h-4" /> Flashcards
            </button>
          )}
          {hasAI && generatedContent?.quiz && (
            <button
              onClick={() => setActiveTab("quiz")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap ${
                activeTab === "quiz" ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <CheckSquare className="w-4 h-4" /> Quiz
            </button>
          )}
          {hasAI && generatedContent?.audioScript && (
            <button
              onClick={() => setActiveTab("audio")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap ${
                activeTab === "audio" ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Headphones className="w-4 h-4" /> Audio Recap
            </button>
          )}
        </div>
      </div>

      <div className="min-h-[50vh]">
        {activeTab === "original" && (
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm prose prose-sm max-w-none text-slate-700 whitespace-pre-wrap">
            {documentModel.textContent}
          </div>
        )}
        {activeTab === "summary" && generatedContent?.summary && <SummaryView summary={generatedContent.summary} />}
        {activeTab === "flashcards" && generatedContent?.flashcards && <FlashcardView flashcards={generatedContent.flashcards} />}
        {activeTab === "quiz" && generatedContent?.quiz && <QuizView quiz={generatedContent.quiz} />}
        {activeTab === "audio" && generatedContent?.audioScript && (
          <AudioView 
            script={generatedContent.audioScript} 
            initialAudioUrl={generatedContent.audioUrl} 
            onAudioGenerated={handleAudioGenerated} 
          />
        )}
      </div>
    </div>
  );
}
