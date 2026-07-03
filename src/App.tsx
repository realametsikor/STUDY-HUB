import React, { useState } from "react";
import UploadZone from "./components/UploadZone";
import SummaryView from "./components/SummaryView";
import FlashcardView from "./components/FlashcardView";
import QuizView from "./components/QuizView";
import AudioView from "./components/AudioView";
import { StudyData } from "./types";
import { BookOpen, Layers, CheckSquare, Headphones, GraduationCap } from "lucide-react";

type TabType = "summary" | "flashcards" | "quiz" | "audio";

export default function App() {
  const [studyData, setStudyData] = useState<StudyData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("summary");

  const handleGenerate = async (params: { text?: string; fileData?: string; fileName?: string; mimeType?: string }) => {
    setIsLoading(true);
    setStatusMessage("Analyzing content with Gemini...");
    
    try {
      const response = await fetch("/api/study/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Generation failed");
      }

      const data = await response.json();
      setStudyData(data);
      setActiveTab("summary");
    } catch (error: any) {
      console.error(error);
      alert(error.message);
    } finally {
      setIsLoading(false);
      setStatusMessage("");
    }
  };

  const handleAudioGenerated = (url: string) => {
    if (studyData) {
      setStudyData({ ...studyData, audioUrl: url });
    }
  };

  const handleReset = () => {
    setStudyData(null);
  };

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-sm shadow-indigo-200">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl text-slate-900 tracking-tight">StudyHub</span>
          </div>
          
          {studyData && (
            <button 
              onClick={handleReset}
              className="text-sm font-semibold text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              Start New Topic
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 md:py-16">
        {!studyData ? (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10 space-y-4">
              <h1 className="text-4xl md:text-5xl font-extrabold font-display text-slate-900 tracking-tight">
                Turn any lecture into a <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500">study engine</span>.
              </h1>
              <p className="text-slate-500 text-lg max-w-xl mx-auto">
                Upload your course slides or notes. We automatically generate summaries, flashcards, timed quizzes, and a podcast audio recap.
              </p>
            </div>
            <UploadZone onGenerate={handleGenerate} isLoading={isLoading} statusMessage={statusMessage} />
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Tabs Navigation */}
            <div className="flex justify-center mb-8">
              <div className="inline-flex bg-white border border-slate-200 rounded-2xl p-1.5 shadow-sm overflow-x-auto max-w-full">
                <button
                  onClick={() => setActiveTab("summary")}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === "summary" ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <BookOpen className="w-4 h-4" /> Summary
                </button>
                <button
                  onClick={() => setActiveTab("flashcards")}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === "flashcards" ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Layers className="w-4 h-4" /> Flashcards
                </button>
                <button
                  onClick={() => setActiveTab("quiz")}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === "quiz" ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <CheckSquare className="w-4 h-4" /> Quiz
                </button>
                <button
                  onClick={() => setActiveTab("audio")}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === "audio" ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Headphones className="w-4 h-4" /> Audio Recap
                </button>
              </div>
            </div>

            {/* Tab Content Areas */}
            <div className="min-h-[60vh]">
              {activeTab === "summary" && <SummaryView summary={studyData.summary} />}
              {activeTab === "flashcards" && <FlashcardView flashcards={studyData.flashcards} />}
              {activeTab === "quiz" && <QuizView quiz={studyData.quiz} />}
              {activeTab === "audio" && (
                <AudioView 
                  script={studyData.audioScript} 
                  initialAudioUrl={studyData.audioUrl} 
                  onAudioGenerated={handleAudioGenerated} 
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

