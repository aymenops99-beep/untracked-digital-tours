import { create } from "zustand";

interface JourneyState {
  journeyStarted: boolean;
  currentStopId: number;
  completedStops: number[];
  isPlaying: boolean;
  
  startJourney: () => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  advanceStop: () => void;
  resetJourney: () => void;
}

export const useJourneyState = create<JourneyState>((set, get) => ({
  journeyStarted: false,
  currentStopId: 1,
  completedStops: [],
  isPlaying: false,

  startJourney: () => set({ journeyStarted: true, currentStopId: 1, completedStops: [], isPlaying: true }),
  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  advanceStop: () => {
    const { currentStopId, completedStops } = get();
    if (currentStopId < 4) {
      set({ 
        currentStopId: currentStopId + 1, 
        completedStops: [...completedStops, currentStopId],
        isPlaying: true 
      });
    } else {
      set({ 
        completedStops: [...completedStops, currentStopId],
        isPlaying: false 
      });
    }
  },
  resetJourney: () => set({
    journeyStarted: false,
    currentStopId: 1,
    completedStops: [],
    isPlaying: false
  })
}));
