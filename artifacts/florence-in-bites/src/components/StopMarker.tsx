import React from "react";
import L from "leaflet";
import { Marker } from "react-leaflet";

interface StopMarkerProps {
  id: number;
  lat: number;
  lng: number;
  isCurrent: boolean;
  isCompleted: boolean;
}

export function StopMarker({ id, lat, lng, isCurrent, isCompleted }: StopMarkerProps) {
  const getIconClass = () => {
    let classes = "flex items-center justify-center rounded-full font-serif font-bold border-2 transition-all duration-500 shadow-lg";
    
    if (isCurrent) {
      classes += " bg-primary text-primary-foreground border-primary w-10 h-10 text-lg scale-110 z-50 animate-pulse";
    } else if (isCompleted) {
      classes += " bg-primary/20 text-primary border-primary/50 w-8 h-8 text-sm opacity-80";
    } else {
      classes += " bg-background text-muted-foreground border-muted w-8 h-8 text-sm opacity-60";
    }
    
    return classes;
  };

  const icon = L.divIcon({
    className: "custom-leaflet-icon", // wrapper
    html: `<div class="${getIconClass()}">${id}</div>`,
    iconSize: isCurrent ? [40, 40] : [32, 32],
    iconAnchor: isCurrent ? [20, 20] : [16, 16],
  });

  return (
    <Marker position={[lat, lng]} icon={icon} />
  );
}