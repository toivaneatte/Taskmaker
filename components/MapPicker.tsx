"use client";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { useState } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import type { LeafletMouseEvent } from "leaflet";

// fix default icon
const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function MapPicker({ onSelect }: { onSelect: (pos: { lat: number; lng: number }) => void }) {
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);

  function LocationMarker() {
    useMapEvents({
      click(e: LeafletMouseEvent) {
        const pos = { lat: e.latlng.lat, lng: e.latlng.lng };
        setPosition(pos);
        onSelect(pos);
      },
    });

    return position ? <Marker position={[position.lat, position.lng]} icon={markerIcon} /> : null;
  }

  return (
    <MapContainer
      center={[60.1695, 24.9354]}
      zoom={12}
      className="h-64 w-full rounded border"
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <LocationMarker />
    </MapContainer>
  );
}
