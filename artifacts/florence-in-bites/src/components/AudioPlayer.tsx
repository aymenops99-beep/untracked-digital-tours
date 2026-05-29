import React from "react";
import { Play, Pause } from "lucide-react";

function formatTime(seconds: number) {
  if (!seconds || isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface AudioPlayerProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  audioProgress: number;
  currentTime: number;
  duration: number;
  hasAudio: boolean;
}

export function AudioPlayer({ 
  isPlaying, 
  onTogglePlay, 
  audioProgress, 
  currentTime, 
  duration,
  hasAudio
}: AudioPlayerProps) {
  
  if (!hasAudio) {
    return (
      <div className="flex flex-col gap-3 mt-4 text-center p-4 rounded bg-white/5 border border-white/10">
        <p className="text-muted-foreground text-sm">No audio available for this stop.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 mt-4">
      <div className="flex items-center justify-between gap-4">
        <button 
          onClick={onTogglePlay}
          className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground hover:scale-105 transition-transform"
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
        </button>
        
        <div className="flex-1 flex flex-col gap-1">
          <div className="h-1 bg-white/10 rounded-full overflow-hidden w-full relative">
            <div 
              className="absolute top-0 left-0 h-full bg-primary transition-all duration-200 ease-linear"
              style={{ width: `${audioProgress * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground font-mono">
            <span>{formatTime(currentTime)}</span>
            <span>-{formatTime(duration - currentTime)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}