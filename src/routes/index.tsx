import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, MapPin, Camera, BarChart3, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CivicReport — Report potholes, garbage & more" },
      { name: "description", content: "A modern platform for citizens to report civic issues and track resolution in real time." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { user } = useAuth();
  const { data: stats } = useQuery({
    queryKey: ["public-stats"],
    queryFn: async () => {
      const { count: total } = await supabase.from("complaints").select("*", { count: "exact", head: true });
      const { count: resolved } = await supabase
        .from("complaints")
        .select("*", { count: "exact", head: true })
        .eq("status", "Resolved");
      return { total: total ?? 0, resolved: resolved ?? 0 };
    },
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">C</div>
            CivicReport
          </Link>
          <nav className="flex items-center gap-2">
            {user ? (
              <Button asChild><Link to="/dashboard">Dashboard</Link></Button>
            ) : (
              <>
                <Button asChild variant="ghost"><Link to="/login">Sign in</Link></Button>
                <Button asChild><Link to="/register">Get started</Link></Button>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            Built for citizens & local governments
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight md:text-6xl">
            Report civic issues. <span className="text-primary">Get them fixed.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Snap a photo, drop a pin, and let your city know about potholes, broken lights, garbage,
            and more — and watch as they get resolved.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" asChild>
              <Link to={user ? "/raise" : "/register"}>
                Report an issue <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/login">I already have an account</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="container mx-auto px-4 pb-16">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: "Total reports", value: stats?.total ?? "—" },
            { label: "Resolved", value: stats?.resolved ?? "—" },
            { label: "Categories tracked", value: "7" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border bg-card p-6 text-center">
              <div className="text-4xl font-bold tracking-tight">{s.value}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-secondary/30">
        <div className="container mx-auto grid gap-8 px-4 py-20 md:grid-cols-3">
          {[
            { icon: Camera, t: "Photo + GPS", d: "Attach an image and auto-tag the exact location." },
            { icon: MapPin, t: "Live map", d: "Browse complaints across your city on an interactive map." },
            { icon: BarChart3, t: "Track progress", d: "Follow status updates from Pending to Resolved." },
            { icon: ShieldCheck, t: "Admin tools", d: "Filter, search, prioritize and resolve at scale." },
            { icon: ArrowRight, t: "Built to scale", d: "Modular architecture ready for AI classification & analytics." },
            { icon: MapPin, t: "Open data", d: "Designed for transparency and civic accountability." },
          ].map((f) => (
            <div key={f.t} className="rounded-xl border bg-card p-6">
              <f.icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-semibold">{f.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} CivicConnect. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
