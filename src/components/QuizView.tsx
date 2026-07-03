import React, { useState, useEffect } from "react";
import { QuizQuestion } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Timer, Trophy, XCircle, CheckCircle, ArrowRight, RefreshCcw } from "lucide-react";

interface QuizViewProps {
  quiz: QuizQuestion[];
}

export default function QuizView({ quiz }: QuizViewProps) {
  const [started, setStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  
  // Timer state
  const TIME_PER_QUESTION = 30; // seconds
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);

  useEffect(() => {
    if (started && !finished && !showExplanation) {
      if (timeLeft > 0) {
        const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
        return () => clearTimeout(timerId);
      } else {
        // Time is up
        handleTimeUp();
      }
    }
  }, [started, finished, showExplanation, timeLeft]);

  const handleTimeUp = () => {
    setSelectedAnswer(null); // Explicitly no answer
    setShowExplanation(true);
  };

  const handleStart = () => {
    setStarted(true);
    setCurrentQuestionIndex(0);
    setScore(0);
    setFinished(false);
    setShowExplanation(false);
    setTimeLeft(TIME_PER_QUESTION);
    setSelectedAnswer(null);
  };

  const handleOptionSelect = (option: string) => {
    if (showExplanation) return;
    
    setSelectedAnswer(option);
    setShowExplanation(true);
    
    if (option === quiz[currentQuestionIndex].correctAnswer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quiz.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
      setTimeLeft(TIME_PER_QUESTION);
    } else {
      setFinished(true);
    }
  };

  if (!quiz || quiz.length === 0) {
    return <div className="text-center p-8 text-slate-500">No quiz questions available.</div>;
  }

  // Pre-Start Screen
  if (!started) {
    return (
      <div className="flex flex-col items-center justify-center max-w-lg mx-auto py-12 px-6 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
        <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-6">
          <Timer className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold font-display text-slate-800 mb-2">Timed Knowledge Check</h2>
        <p className="text-slate-500 mb-8 text-sm leading-relaxed">
          Ready to test your retention? You have {TIME_PER_QUESTION} seconds per question. Immediate feedback will be provided.
        </p>
        <button
          onClick={handleStart}
          className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
        >
          Start Quiz ({quiz.length} Questions)
        </button>
      </div>
    );
  }

  // Results Screen
  if (finished) {
    const percentage = Math.round((score / quiz.length) * 100);
    let message = "Keep studying!";
    if (percentage >= 80) message = "Excellent work!";
    else if (percentage >= 60) message = "Good job!";

    return (
      <div className="flex flex-col items-center justify-center max-w-lg mx-auto py-12 px-6 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mb-6">
          <Trophy className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-bold font-display text-slate-800 mb-2">{percentage}% Score</h2>
        <p className="text-slate-600 font-medium mb-1">{message}</p>
        <p className="text-slate-400 text-sm mb-8">You answered {score} out of {quiz.length} correctly.</p>
        
        <button
          onClick={handleStart}
          className="flex items-center gap-2 px-6 py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-xl border border-slate-200 transition-all active:scale-95 cursor-pointer"
        >
          <RefreshCcw className="w-4 h-4" />
          Retake Quiz
        </button>
      </div>
    );
  }

  // Active Quiz View
  const currentQuestion = quiz[currentQuestionIndex];
  const isTimeCritical = timeLeft <= 5 && !showExplanation;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">
          Question {currentQuestionIndex + 1} of {quiz.length}
        </span>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-mono text-sm font-bold border transition-colors ${
          isTimeCritical 
            ? "bg-rose-50 text-rose-600 border-rose-200 animate-pulse" 
            : "bg-slate-50 text-slate-600 border-slate-200"
        }`}>
          <Timer className="w-4 h-4" />
          00:{timeLeft.toString().padStart(2, '0')}
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
        <div 
          className="h-full bg-indigo-500 transition-all duration-300 ease-out"
          style={{ width: `${((currentQuestionIndex) / quiz.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm mt-6">
        <h3 className="text-xl md:text-2xl font-semibold text-slate-800 font-display mb-8">
          {currentQuestion.question}
        </h3>

        <div className="space-y-3">
          {currentQuestion.options.map((option, idx) => {
            let stateClass = "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 text-slate-700";
            let icon = null;

            if (showExplanation) {
              if (option === currentQuestion.correctAnswer) {
                stateClass = "border-emerald-500 bg-emerald-50 text-emerald-800 font-medium";
                icon = <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />;
              } else if (option === selectedAnswer) {
                stateClass = "border-rose-300 bg-rose-50 text-rose-800";
                icon = <XCircle className="w-5 h-5 text-rose-500 shrink-0" />;
              } else {
                stateClass = "border-slate-100 bg-slate-50 text-slate-400 opacity-60";
              }
            }

            return (
              <button
                key={idx}
                disabled={showExplanation}
                onClick={() => handleOptionSelect(option)}
                className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all flex items-center justify-between gap-4 cursor-pointer ${stateClass}`}
              >
                <span className="text-sm md:text-base">{option}</span>
                {icon}
              </button>
            );
          })}
        </div>

        {/* Explanation Box */}
        <AnimatePresence>
          {showExplanation && (
            <motion.div
              initial={{ opacity: 0, y: 10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              className="mt-6 pt-6 border-t border-slate-100"
            >
              <div className="flex flex-col gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2">Explanation</p>
                  <p className="text-slate-700 text-sm leading-relaxed bg-slate-50 p-4 rounded-xl">
                    {currentQuestion.explanation}
                  </p>
                </div>
                <button
                  onClick={handleNextQuestion}
                  className="self-end flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all cursor-pointer"
                >
                  {currentQuestionIndex < quiz.length - 1 ? "Next Question" : "View Results"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
