import React from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

export default function Welcome() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/login");
      }
    });
  };

  return (
    <div className="min-h-[100dvh] w-full bg-background relative flex flex-col items-center justify-center overflow-hidden">
      {/* Ambient background image effect */}
      <div 
        className="absolute inset-0 z-0 opacity-40 bg-cover bg-center"
        style={{ 
          backgroundImage: 'url("https://images.unsplash.com/photo-1543429776-278262aeb7f8?auto=format&fit=crop&q=80")',
          filter: 'grayscale(30%) sepia(20%)'
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent z-10" />

      {isAuthenticated && (
        <div className="absolute top-6 right-6 z-30 flex items-center gap-4">
          <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
          <Button variant="outline" size="sm" onClick={handleLogout} data-testid="button-logout">
            Logout
          </Button>
        </div>
      )}

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
        className="z-20 flex flex-col items-center text-center px-6 max-w-lg"
      >
        <h1 className="text-5xl md:text-7xl font-serif font-medium text-foreground tracking-tight mb-6">
          Untracked<br/><span className="text-primary italic">Digital Tours</span>
        </h1>
        
        <p className="text-muted-foreground text-lg md:text-xl font-light leading-relaxed mb-12 max-w-sm">
          Cinematic walking tours that bring every destination to life — wherever in the world you are.
        </p>

        <button 
          onClick={() => setLocation(isAuthenticated ? "/tours" : "/login")}
          className="group relative px-8 py-4 bg-transparent border border-primary text-primary overflow-hidden transition-all duration-500 hover:text-primary-foreground hover:border-transparent"
          data-testid="button-browse-tours"
        >
          <div className="absolute inset-0 w-full h-full bg-primary transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-out z-0" />
          <span className="relative z-10 font-sans tracking-widest uppercase text-sm font-medium">Browse Tours</span>
        </button>
      </motion.div>
    </div>
  );
}