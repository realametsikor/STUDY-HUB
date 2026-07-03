import React, { useState } from "react";
import { Summary, Topic } from "../types";
import { BookOpen, Search, Copy, Check, ChevronRight, Bookmark, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SummaryViewProps {
  summary: Summary;
}

export default function SummaryView({ summary }: SummaryViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeTopicIndex, setActiveTopicIndex] = useState<number | null>(0);

  const handleCopy = () => {
    const formattedText = `
${summary.title}
=========================================

KEY TAKEAWAYS:
${summary.keyTakeaways.map((k) => `- ${k}`).join("\n")}

${summary.topics
  .map(
    (t) => `
-----------------------------------------
## ${t.title}
-----------------------------------------
${t.content}
`
  )
  .join("\n")}
    `;

    navigator.clipboard.writeText(formattedText.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredTopics = summary.topics.filter(
    (topic) =>
      topic.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      topic.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="summary-section" className="space-y-8">
      {/* Header and Quick Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 p-6 rounded-3xl border border-slate-100">
        <div>
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider">
            AI Study Guide
          </span>
          <h2 id="summary-title" className="text-2xl md:text-3xl font-bold font-display text-slate-800 mt-2">
            {summary.title}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Synthesized study outline containing {summary.topics.length} core subject areas
          </p>
        </div>

        <button
          id="copy-summary-btn"
          onClick={handleCopy}
          className="self-start md:self-center flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-600 hover:text-indigo-600 border border-slate-200 rounded-xl text-sm font-semibold shadow-sm transition-all active:scale-[0.98] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-500" />
              <span className="text-emerald-600 font-bold">Copied Guide!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copy Full Guide</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Core Topics List & Search */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold font-display text-slate-800 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-500" />
              Course Modules
            </h3>

            {/* In-Summary Search Bar */}
            <div className="relative w-48 md:w-64">
              <input
                id="summary-search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search guide..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs text-slate-700 placeholder-slate-400 outline-none transition-all"
              />
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>

          {filteredTopics.length === 0 ? (
            <div className="text-center py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
              <p className="text-sm text-slate-400">No matching lecture subtopics found.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTopics.map((topic, index) => {
                const isActive = activeTopicIndex === index;
                return (
                  <div
                    key={index}
                    className={`rounded-2xl border transition-all ${
                      isActive
                        ? "border-indigo-100 bg-indigo-50/10 shadow-sm"
                        : "border-slate-100 bg-white hover:border-slate-200"
                    }`}
                  >
                    <button
                      onClick={() => setActiveTopicIndex(isActive ? null : index)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-indigo-50 flex items-center justify-center text-xs font-bold text-indigo-600 font-mono">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h4 className="font-semibold text-slate-700 text-sm md:text-base">
                          {topic.title}
                        </h4>
                      </div>
                      <ChevronRight
                        className={`w-5 h-5 text-slate-400 transition-transform ${
                          isActive ? "rotate-90 text-indigo-500" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 pt-1 border-t border-slate-100/60">
                            <div className="prose prose-sm prose-slate max-w-none text-slate-600 text-sm leading-relaxed whitespace-pre-line markdown-body">
                              {topic.content}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Key Takeaways Sidebar */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold font-display text-slate-800 flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-indigo-500" />
            Key Exam Insights
          </h3>

          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 border border-indigo-100 rounded-3xl p-6 space-y-4">
            <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
              High-Yield Memo List
            </p>
            
            <ul className="space-y-4">
              {summary.keyTakeaways.map((takeaway, index) => (
                <li key={index} className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm border border-indigo-100 mt-0.5">
                    <span className="text-xs font-bold text-indigo-600 font-mono">{index + 1}</span>
                  </div>
                  <p className="text-xs md:text-sm text-slate-700 font-medium leading-relaxed">
                    {takeaway}
                  </p>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-indigo-600 bg-white/70 border border-indigo-100 rounded-xl p-2.5">
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                <span>Tip: Active recall on these key highlights beats simple reread during UG exam prep.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
