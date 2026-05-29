import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Polyline, ZoomControl, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { StopMarker } from "./StopMarker";
import { Stop } from "@workspace/api-client-react/dist/generated/api.schemas";

interface JourneyMapProps {
  stops: Stop[];
  currentStopId: number;
  completedStops: number[];
  cityCenter?: [number, number] | null;
  gpxFileUrl?: string | null;
}

function parseGpx(text: string): [number, number][] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, "application/xml");
  const points: [number, number][] = [];
  doc.querySelectorAll("trkpt, rtept, wpt").forEach((pt) => {
    const lat = parseFloat(pt.getAttribute("lat") || "");
    const lon = parseFloat(pt.getAttribute("lon") || "");
    if (!isNaN(lat) && !isNaN(lon)) points.push([lat, lon]);
  });
  return points;
}

function useGpxRoute(gpxFileUrl: string | null | undefined): [number, number][] {
  const [route, setRoute] = useState<[number, number][]>([]);

  useEffect(() => {
    if (!gpxFileUrl) {
      setRoute([]);
      return;
    }
    let cancelled = false;
    fetch(gpxFileUrl)
      .then((r) => r.text())
      .then((text) => {
        if (!cancelled) setRoute(parseGpx(text));
      })
      .catch(() => {
        if (!cancelled) setRoute([]);
      });
    return () => { cancelled = true; };
  }, [gpxFileUrl]);

  return route;
}

// Fly to city center when it changes (without remounting the map)
function MapFlyTo({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true });
  }, [center[0], center[1]]);
  return null;
}

export function JourneyMap({ stops, currentStopId, completedStops, cityCenter, gpxFileUrl }: JourneyMapProps) {
  const gpxRoute = useGpxRoute(gpxFileUrl);

  // Center priority: first stop > city center > hardcoded fallback
  const center: [number, number] = stops.length > 0
    ? [stops[0].lat, stops[0].lng]
    : cityCenter ?? [43.7696, 11.2558];

  // Dashed connector between stops (subtle)
  const stopPolyline: [number, number][] = stops.map((s) => [s.lat, s.lng]);

  // Calculate initial zoom: tighter if we have a GPX route or stops, wider for city-only
  const initialZoom = stops.length > 0 || gpxRoute.length > 0 ? 15 : 13;

  return (
    <div className="absolute inset-0 w-full h-full bg-background z-0">
      <MapContainer
        center={center}
        zoom={initialZoom}
        zoomControl={false}
        className="w-full h-full"
        style={{ background: "var(--background)" }}
        dragging={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          className="map-tiles"
        />

        {/* GPX route — prominent amber trace */}
        {gpxRoute.length > 1 && (
          <Polyline
            positions={gpxRoute}
            pathOptions={{
              color: "hsl(var(--primary))",
              weight: 3.5,
              opacity: 0.85,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
        )}

        {/* Dashed connector between stops */}
        {stopPolyline.length > 1 && (
          <Polyline
            positions={stopPolyline}
            pathOptions={{
              color: "rgba(255,255,255,0.3)",
              weight: 1.5,
              opacity: 0.6,
              dashArray: "4, 10",
            }}
          />
        )}

        {stops.map((stop) => (
          <StopMarker
            key={stop.id}
            id={stop.id}
            lat={stop.lat}
            lng={stop.lng}
            isCurrent={stop.id === currentStopId}
            isCompleted={completedStops.includes(stop.id)}
          />
        ))}

        {/* Fly to city center if no stops yet */}
        {stops.length === 0 && cityCenter && <MapFlyTo center={cityCenter} />}
      </MapContainer>

      <style dangerouslySetInnerHTML={{ __html: `
        .map-tiles {
          filter: grayscale(20%) brightness(0.85) saturate(0.9) sepia(20%) hue-rotate(10deg);
        }
      ` }} />
    </div>
  );
}
