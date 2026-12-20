"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type LeafletMapProps = {
  coordinates: { lat: number; lng: number } | null;
  address: string | null;
};

export function LeafletMap({ coordinates, address }: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!coordinates || !containerRef.current) return;

    const map = L.map(containerRef.current).setView(
      [coordinates.lat, coordinates.lng],
      15
    );

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
    }).addTo(map);

    L.marker([coordinates.lat, coordinates.lng])
      .addTo(map)
      .bindPopup(address || "Venue location");

    return () => {
      map.remove();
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
