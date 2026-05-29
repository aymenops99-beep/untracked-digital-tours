import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, ChevronRight, ChevronLeft } from "lucide-react";
import { AudioPlayer } from "./AudioPlayer";
import { Stop } from "@workspace/api-client-react/dist/generated/api.schemas";

interface ProgressPanelProps {
  currentStop: Stop;
  nextStop?: Stop;
  totalStops: number;
  currentIndex: number;
  isPlaying: boolean;
  audioProgress: number;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export function ProgressPanel({
  currentStop,
  nextStop,
  totalStops,
  currentIndex,
  isPlaying,
  audioProgress,
  currentTime,
  duration,
  onTogglePlay,
  onNext,
  onPrev
}: ProgressPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="fixed bottom-0 left-0 w-full z-50 p-4 md:p-6 flex justify-center pointer-events-none">
      <div className="w-full max-w-md bg-background/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl pointer-events-auto">
        
        {/* Header / Toggle */}
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full px-5 py-3 flex items-center justify-between border-b border-white/5 hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-widest text-primary font-medium">
              Stop {currentIndex + 1} of {totalStops}
            </span>
          </div>
          {isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronUp className="w-4 h-4 text-muted-foreground" />}
        </button>

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="p-5 flex flex-col gap-4">
                <div>
                  <h2 className="text-2xl font-serif font-medium text-foreground mb-1">{currentStop.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {currentStop.description}
                  </p>
                </div>

                <AudioPlayer 
                  isPlaying={isPlaying}
                  onTogglePlay={onTogglePlay}
                  audioProgress={audioProgress}
                  currentTime={currentTime}
                  duration={duration}
                  hasAudio={!!currentStop.audioFileUrl}
                />

                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                  <button 
                    onClick={onPrev}
                    disabled={currentIndex === 0}
                    className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>
                  
                  <button 
                    onClick={onNext}
                    className="flex items-center gap-2 text-xs uppercase tracking-widest text-primary hover:text-primary-foreground transition-colors"
                  >
                    {currentIndex === totalStops - 1 ? "Complete" : "Next Stop"} <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {nextStop && (
                  <div className="mt-2 text-center text-xs">
                    <span className="text-muted-foreground uppercase tracking-wider block mb-1">Walking toward</span>
                    <span className="text-foreground">{nextStop.title}</span>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}