import { STATUS_COLORS, PRIORITY_COLORS, type ComplaintStatus, type ComplaintPriority } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: ComplaintStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", STATUS_COLORS[status], className)}>
      {status}
    </span>
  );
}

export function PriorityBadge({ priority, className }: { priority: ComplaintPriority; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", PRIORITY_COLORS[priority], className)}>
      {priority}
    </span>
  );
}
