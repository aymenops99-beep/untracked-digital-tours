import React, { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { useGetTour } from "@workspace/api-client-react";
import { JourneyMap } from "@/components/JourneyMap";
import { ProgressPanel } from "@/components/ProgressPanel";
import { motion } from "framer-motion";

export default function TourExperience() {
  const { id } = useParams<{ id: string }>();
  const tourId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();

  const { data: tour, isLoading } = useGetTour(tourId, {
    query: {
      enabled: !!tourId,
    }
  });

  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [completedStops, setCompletedStops] = useState<number[]>([]);
  
  // Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stops = tour?.stops || [];
  const currentStop = stops[currentStopIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      setAudioProgress(0);
      setCurrentTime(0);
      setDuration(0);
      
      if (currentStop?.audioFileUrl) {
        audioRef.current.src = currentStop.audioFileUrl;
        audioRef.current.load();
      } else {
        audioRef.current.src = "";
      }
    }
  }, [currentStop]);

  useEffect(() => {
    const handleTimeUpdate = () => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime);
        setAudioProgress(audioRef.current.currentTime / (audioRef.current.duration || 1));
      }
    };

    const handleLoadedMetadata = () => {
      if (audioRef.current) {
        setDuration(audioRef.current.duration);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      if (currentStop && !completedStops.includes(currentStop.id)) {
        setCompletedStops((prev) => [...prev, currentStop.id]);
      }
    };

    if (audioRef.current) {
      audioRef.current.addEventListener('timeupdate', handleTimeUpdate);
      audioRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
      audioRef.current.addEventListener('ended', handleEnded);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('timeupdate', handleTimeUpdate);
        audioRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata);
        audioRef.current.removeEventListener('ended', handleEnded);
      }
    };
  }, [currentStop, completedStops]);

  const togglePlay = () => {
    if (!audioRef.current || !currentStop?.audioFileUrl) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (currentStopIndex < stops.length - 1) {
      if (currentStop && !completedStops.includes(currentStop.id)) {
        setCompletedStops((prev) => [...prev, currentStop.id]);
      }
      setCurrentStopIndex((prev) => prev + 1);
    } else {
      if (currentStop && !completedStops.includes(currentStop.id)) {
        setCompletedStops((prev) => [...prev, currentStop.id]);
      }
      setLocation("/complete");
    }
  };

  const handlePrev = () => {
    if (currentStopIndex > 0) {
      setCurrentStopIndex((prev) => prev - 1);
    }
  };

  if (isLoading || !tour) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center text-muted-foreground">
        Loading tour...
      </div>
    );
  }

  if (stops.length === 0) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center flex-col">
        <h2 className="text-2xl font-serif text-foreground mb-4">No stops available</h2>
        <button onClick={() => setLocation("/tours")} className="text-primary underline">Return to tours</button>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      className="relative w-full h-[100dvh] overflow-hidden"
    >
      <audio ref={audioRef} className="hidden" />

      <JourneyMap
        stops={stops}
        currentStopId={currentStop.id}
        completedStops={completedStops}
        cityCenter={tour.cityLat != null && tour.cityLng != null ? [tour.cityLat, tour.cityLng] : null}
        gpxFileUrl={tour.gpxFileUrl}
      />
      
      <ProgressPanel 
        currentStop={currentStop}
        nextStop={stops[currentStopIndex + 1]}
        totalStops={stops.length}
        currentIndex={currentStopIndex}
        isPlaying={isPlaying}
        audioProgress={audioProgress}
        currentTime={currentTime}
        duration={duration}
        onTogglePlay={togglePlay}
        onNext={handleNext}
        onPrev={handlePrev}
      />
    </motion.div>
  );
}