"use client"

import L from "leaflet"
import "leaflet/dist/leaflet.css"

export const LeafletMap = ({
  coordinates,
  address,
}: {
  coordinates: { lat: number; lng: number } | null
  address: string | null
}) => {
  useEffect(() => {
    if (!coordinates) return

    const map = L.map("map").setView([coordinates.lat, coordinates.lng], 15)

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
    }).addTo(map)

    L.marker([coordinates.lat, coordinates.lng])
      .addTo(map)
      .bindPopup(address || "Venue location")
      .openPopup()
  }, [coordinates])

  return (
    <div id="map" className="rounded-lg h-64 w-full border border-gray-200 overflow-hidden" />
  )
}