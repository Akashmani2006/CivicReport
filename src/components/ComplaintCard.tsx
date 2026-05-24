import { Link } from "@tanstack/react-router";
import { MapPin, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge, PriorityBadge } from "./StatusBadge";
import type { Complaint } from "@/services/complaints";

export function ComplaintCard({ complaint }: { complaint: Complaint }) {
  return (
    <Link
      to="/complaints/$id"
      params={{ id: complaint.id }}
      className="block transition hover:-translate-y-0.5"
    >
      <Card className="overflow-hidden h-full">
        {complaint.image_url && (
          <div className="aspect-video w-full overflow-hidden bg-muted">
            <img src={complaint.image_url} alt={complaint.title} className="h-full w-full object-cover" loading="lazy" />
          </div>
        )}
        <CardContent className="space-y-3 p-5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold leading-tight line-clamp-2">{complaint.title}</h3>
            <StatusBadge status={complaint.status} />
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{complaint.description}</p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="rounded-md bg-secondary px-2 py-1 font-medium text-secondary-foreground">
              {complaint.category}
            </span>
            <PriorityBadge priority={complaint.priority} />
            {complaint.address && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {complaint.address}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" /> {new Date(complaint.created_at).toLocaleDateString()}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
