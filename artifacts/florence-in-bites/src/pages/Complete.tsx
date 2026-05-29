import React, { useEffect } from "react";
import { useLocation } from "wouter";
import { useJourneyState } from "@/hooks/useJourneyState";
import { motion } from "framer-motion";

export default function Complete() {
  const [, setLocation] = useLocation();
  const { completedStops, resetJourney } = useJourneyState();

  useEffect(() => {
    if (completedStops.length < 4) {
      setLocation("/");
    }
  }, [completedStops, setLocation]);

  const handleRestart = () => {
    resetJourney();
    setLocation("/");
  };

  return (
    <div className="min-h-[100dvh] w-full bg-background relative flex flex-col items-center justify-center overflow-hidden">
      <div 
        className="absolute inset-0 z-0 opacity-30 bg-cover bg-center"
        style={{ 
          backgroundImage: 'url("https://images.unsplash.com/photo-1543429776-278262aeb7f8?auto=format&fit=crop&q=80")',
          filter: 'grayscale(50%) blur(4px)'
        }}
      />
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="z-20 flex flex-col items-center text-center px-6 max-w-lg"
      >
        <span className="text-primary text-sm uppercase tracking-[0.3em] mb-6">Fin</span>
        <h1 className="text-4xl md:text-5xl font-serif font-medium text-foreground tracking-tight mb-8">
          You have completed<br/><span className="italic">this tour</span>
        </h1>
        
        <div className="w-12 h-[1px] bg-primary/50 mb-8" />
        
        <p className="text-muted-foreground text-base font-light leading-relaxed mb-12">
          The tastes of the city remain, echoing in the quiet streets.
        </p>

        <button 
          onClick={handleRestart}
          className="text-sm font-sans tracking-widest uppercase text-muted-foreground hover:text-primary transition-colors duration-300"
        >
          Restart Journey
        </button>
      </motion.div>
    </div>
  );
}
