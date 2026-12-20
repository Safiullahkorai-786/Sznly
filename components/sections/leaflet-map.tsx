"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

type LeafletMapProps = {
  coordinates: { lat: number; lng: number } | null;
  address: string | null;
};

export function LeafletMap({ coordinates, address }: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!coordinates || !containerRef.current) return;

    const mapCoordinates = coordinates;
    let active = true;
    let map: import("leaflet").Map | undefined;

    async function initializeMap() {
      // Leaflet reads the browser window during module initialization.
      // Load it only in the browser so Next.js can prerender importing routes.
      const leafletModule = await import("leaflet");
      if (!active || !containerRef.current) return;

      const L = leafletModule.default;
      map = L.map(containerRef.current).setView(
        [mapCoordinates.lat, mapCoordinates.lng],
        15
      );

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
      }).addTo(map);

      L.marker([mapCoordinates.lat, mapCoordinates.lng])
        .addTo(map)
        .bindPopup(address || "Venue location");
    }

    void initializeMap();

    return () => {
      active = false;
      map?.remove();
    };
  }, [coordinates, address]);

  return (
    <div
      ref={containerRef}
      className="h-64 w-full overflow-hidden rounded-lg border border-gray-200"
      aria-label="Venue map"
    />
  );
}
