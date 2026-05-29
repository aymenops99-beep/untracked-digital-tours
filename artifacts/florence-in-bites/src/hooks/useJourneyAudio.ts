import { useEffect, useRef, useState } from "react";
import { useJourneyState } from "./useJourneyState";
import { STOPS } from "@/data/stops";

export function useJourneyAudio() {
  const { currentStopId, isPlaying, advanceStop } = useJourneyState();
  const [audioProgress, setAudioProgress] = useState(0); // 0 to 1
  const [currentTime, setCurrentTime] = useState(0);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const pausedTimeRef = useRef<number>(0);

  const currentStop = STOPS.find(s => s.id === currentStopId) || STOPS[0];
  const duration = currentStop.duration;

  // Initialize Audio Context
  useEffect(() => {
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new Ctx();
    }
    return () => {
      audioCtxRef.current?.close();
    };
  }, []);

  // Handle Play/Pause and Progress
  useEffect(() => {
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;

    const stopAudio = () => {
      if (oscillatorRef.current) {
        try {
          oscillatorRef.current.stop();
          oscillatorRef.current.disconnect();
        } catch (e) {
          // Ignore
        }
        oscillatorRef.current = null;
      }
      if (gainNodeRef.current) {
        gainNodeRef.current.disconnect();
        gainNodeRef.current = null;
      }
    };

    const startAudio = () => {
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      stopAudio();

      oscillatorRef.current = ctx.createOscillator();
      gainNodeRef.current = ctx.createGain();

      // Slightly different frequency per stop to simulate different ambience
      const baseFreq = 100 + (currentStopId * 15);
      oscillatorRef.current.type = 'sine';
      oscillatorRef.current.frequency.setValueAtTime(baseFreq, ctx.currentTime);

      gainNodeRef.current.gain.setValueAtTime(0, ctx.currentTime);
      gainNodeRef.current.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2); // Soft volume

      oscillatorRef.current.connect(gainNodeRef.current);
      gainNodeRef.current.connect(ctx.destination);
      oscillatorRef.current.start();
    };

    if (isPlaying) {
      startAudio();
      startTimeRef.current = Date.now() - pausedTimeRef.current * 1000;

      const updateProgress = () => {
        if (!startTimeRef.current) return;
        const now = Date.now();
        const elapsed = (now - startTimeRef.current) / 1000;
        
        if (elapsed >= duration) {
          setAudioProgress(1);
          setCurrentTime(duration);
          pausedTimeRef.current = 0;
          stopAudio();
          advanceStop();
        } else {
          setAudioProgress(elapsed / duration);
          setCurrentTime(elapsed);
          animationFrameRef.current = requestAnimationFrame(updateProgress);
        }
      };
      
      animationFrameRef.current = requestAnimationFrame(updateProgress);
    } else {
      stopAudio();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      pausedTimeRef.current = currentTime;
    }

    return () => {
      stopAudio();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, currentStopId, duration, advanceStop]);

  // Reset progress when stop changes
  useEffect(() => {
    setAudioProgress(0);
    setCurrentTime(0);
    pausedTimeRef.current = 0;
  }, [currentStopId]);

  return { audioProgress, currentTime, duration };
}
