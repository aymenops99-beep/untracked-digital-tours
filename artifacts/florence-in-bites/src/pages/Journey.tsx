import React, { useEffect } from "react";
import { useLocation } from "wouter";
import { useJourneyState } from "@/hooks/useJourneyState";
import { JourneyMap } from "@/components/JourneyMap";
import { ProgressPanel } from "@/components/ProgressPanel";
import { motion } from "framer-motion";

export default function Journey() {
  const [, setLocation] = useLocation();
  const { journeyStarted, currentStopId, completedStops } = useJourneyState();

  useEffect(() => {
    if (!journeyStarted) {
      setLocation("/");
    }
  }, [journeyStarted, setLocation]);

  useEffect(() => {
    if (completedStops.length === 4) {
      setLocation("/complete");
    }
  }, [completedStops, setLocation]);

  if (!journeyStarted) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      className="relative w-full h-[100dvh] overflow-hidden"
    >
      <JourneyMap />
      <ProgressPanel />
    </motion.div>
  );
}
