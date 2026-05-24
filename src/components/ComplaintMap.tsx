import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import iconRetina from "leaflet/dist/images/marker-icon-2x.png";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import type { Complaint } from "@/services/complaints";
import { StatusBadge } from "./StatusBadge";
import { Link } from "@tanstack/react-router";

// Fix default icon in bundlers
L.Icon.Default.mergeOptions({
  iconRetinaUrl: iconRetina,
  iconUrl: icon,
  shadowUrl: iconShadow,
});

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) {
      map.fitBounds(points as L.LatLngBoundsExpression, { padding: [40, 40], maxZoom: 14 });
    }
  }, [points, map]);
  return null;
}

export function ComplaintMap({
  complaints,
  height = "500px",
  center = [20.5937, 78.9629],
}: {
  complaints: Complaint[];
  height?: string;
  center?: [number, number];
}) {
  const points = complaints
    .filter((c) => c.latitude != null && c.longitude != null)
    .map((c) => [c.latitude!, c.longitude!] as [number, number]);

  return (
    <div style={{ height }} className="overflow-hidden rounded-xl border">
      <MapContainer center={center} zoom={5} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={points} />
        {complaints.map((c) =>
          c.latitude != null && c.longitude != null ? (
            <Marker key={c.id} position={[c.latitude, c.longitude]}>
              <Popup>
                <div className="space-y-1">
                  <div className="font-semibold">{c.title}</div>
                  <StatusBadge status={c.status} />
                  <div className="text-xs text-muted-foreground">{c.category}</div>
                  <Link to="/complaints/$id" params={{ id: c.id }} className="text-xs text-primary underline">
                    View details
                  </Link>
                </div>
              </Popup>
            </Marker>
          ) : null,
        )}
      </MapContainer>
    </div>
  );
}
