import React, { useState } from "react";
import { Flashcard } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowRight, RotateCcw, Copy, Check } from "lucide-react";

interface FlashcardViewProps {
  flashcards: Flashcard[];
}

export default function FlashcardView({ flashcards }: FlashcardViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % flashcards.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
    }, 150);
  };

  const currentCard = flashcards[currentIndex];

  if (!flashcards || flashcards.length === 0) {
    return <div className="text-center p-8">No flashcards available.</div>;
  }

  return (
    <div id="flashcard-section" className="flex flex-col items-center justify-center max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold font-display text-slate-800">Active Recall Cards</h2>
        <p className="text-sm text-slate-500">
          Card {currentIndex + 1} of {flashcards.length}
        </p>
      </div>

      {/* Flashcard Container */}
      <div className="w-full relative perspective-[1000px] aspect-[4/3] md:aspect-[3/2]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex + (isFlipped ? "-back" : "-front")}
            initial={{ rotateY: isFlipped ? -90 : 90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: isFlipped ? 90 : -90, opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setIsFlipped(!isFlipped)}
            className={`absolute inset-0 w-full h-full rounded-3xl p-8 flex flex-col justify-center items-center text-center cursor-pointer shadow-xl border-2 transition-colors ${
              isFlipped 
                ? "bg-indigo-50 border-indigo-200 text-indigo-900" 
                : "bg-white border-slate-100 text-slate-800"
            }`}
          >
            <div className="absolute top-6 left-6">
              <span className={`text-xs font-bold uppercase tracking-wider ${isFlipped ? "text-indigo-400" : "text-slate-400"}`}>
                {isFlipped ? "Answer" : "Question"}
              </span>
            </div>
            
            <div className="absolute top-6 right-6">
              <RotateCcw className={`w-5 h-5 ${isFlipped ? "text-indigo-300" : "text-slate-300"}`} />
            </div>

            <p className="text-xl md:text-2xl font-medium leading-relaxed font-display">
              {isFlipped ? currentCard.answer : currentCard.question}
            </p>
            
            <div className="absolute bottom-6 text-xs font-semibold text-slate-400 opacity-60">
              Click to flip
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-6">
        <button
          onClick={handlePrev}
          className="p-3 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        
        <div className="flex gap-2">
          {flashcards.map((_, idx) => (
            <div 
              key={idx} 
              className={`w-2 h-2 rounded-full transition-all ${
                idx === currentIndex ? "bg-indigo-600 w-4" : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="p-3 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
