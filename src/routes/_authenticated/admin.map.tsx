import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { ComplaintMap } from "@/components/ComplaintMap";
import { useAuth } from "@/lib/auth-context";
import { listComplaints } from "@/services/complaints";

export const Route = createFileRoute("/_authenticated/admin/map")({
  component: AdminMapPage,
});

function AdminMapPage() {
  const { role, loading } = useAuth();
  const nav = useNavigate();
  useEffect(() => {
    if (!loading && role !== "admin") nav({ to: "/dashboard" });
  }, [loading, role, nav]);

  const { data: complaints = [] } = useQuery({
    queryKey: ["complaints-all"],
    queryFn: () => listComplaints(),
    enabled: role === "admin",
  });

  if (role !== "admin") return null;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Issues map</h1>
        <p className="text-sm text-muted-foreground">All geo-tagged complaints across the city.</p>
      </div>
      <ComplaintMap complaints={complaints} height="70vh" />
    </div>
  );
}
