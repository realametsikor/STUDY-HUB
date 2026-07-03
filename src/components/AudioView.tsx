import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, FastForward, Rewind, Volume2, Loader2, Headphones } from "lucide-react";

interface AudioViewProps {
  script: string;
  initialAudioUrl?: string;
  onAudioGenerated?: (url: string) => void;
}

export default function AudioView({ script, initialAudioUrl, onAudioGenerated }: AudioViewProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(initialAudioUrl || null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Audio Player State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  // Sync state if prop changes
  useEffect(() => {
    if (initialAudioUrl && initialAudioUrl !== audioUrl) {
      setAudioUrl(initialAudioUrl);
    }
  }, [initialAudioUrl]);

  const generateAudio = async () => {
    if (!script) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const res = await fetch("/api/study/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script }),
      });
      
      if (!res.ok) {
        throw new Error("Failed to generate audio summary.");
      }
      
      const data = await res.json();
      setAudioUrl(data.audioUrl);
      if (onAudioGenerated) onAudioGenerated(data.audioUrl);
    } catch (err: any) {
      setError(err.message || "Failed to connect to TTS service.");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime = (parseFloat(e.target.value) / 100) * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
      setProgress(parseFloat(e.target.value));
    }
  };
  
  const skipTime = (amount: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime += amount;
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Audio Player Card */}
      <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-3xl p-6 md:p-10 text-white shadow-xl relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500 rounded-full blur-3xl opacity-20 pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <Headphones className="w-6 h-6 text-indigo-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-display">Study Recap Audio</h2>
              <p className="text-indigo-200 text-sm">AI Tutor Summary</p>
            </div>
          </div>

          {!audioUrl ? (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center backdrop-blur-sm">
              <p className="text-slate-300 mb-6 text-sm">
                Generate an engaging, podcast-style audio summary of your study guide.
                Perfect for listening on the go or quick reviews.
              </p>
              
              <button
                onClick={generateAudio}
                disabled={isLoading}
                className="px-6 py-3 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Synthesizing Speech...
                  </>
                ) : (
                  <>
                    <Volume2 className="w-5 h-5" />
                    Generate Audio Summary
                  </>
                )}
              </button>
              
              {error && <p className="text-rose-400 text-sm mt-4">{error}</p>}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Player UI */}
              <audio 
                ref={audioRef} 
                src={audioUrl} 
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setIsPlaying(false)}
              />
              
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress || 0}
                  onChange={handleSeek}
                  className="w-full h-1.5 bg-white/20 rounded-full appearance-none cursor-pointer accent-indigo-400"
                />
                <div className="flex justify-between text-xs text-indigo-200 font-mono">
                  <span>{formatTime(audioRef.current?.currentTime || 0)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-6">
                <button 
                  onClick={() => skipTime(-10)}
                  className="p-2 text-white/70 hover:text-white transition-colors cursor-pointer"
                  title="Rewind 10s"
                >
                  <Rewind className="w-6 h-6" />
                </button>
                
                <button 
                  onClick={togglePlay}
                  className="w-16 h-16 bg-white text-indigo-900 rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-white/10 cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 fill-current" />
                  ) : (
                    <Play className="w-6 h-6 fill-current ml-1" />
                  )}
                </button>
                
                <button 
                  onClick={() => skipTime(10)}
                  className="p-2 text-white/70 hover:text-white transition-colors cursor-pointer"
                  title="Forward 10s"
                >
                  <FastForward className="w-6 h-6" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Script Text */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">
          Audio Script Transcript
        </h3>
        <div className="prose prose-sm max-w-none text-slate-600 leading-loose">
          {script.split('\n').map((paragraph, idx) => (
            <p key={idx} className="mb-4">{paragraph}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
