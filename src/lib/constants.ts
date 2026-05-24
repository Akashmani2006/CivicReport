// Centralized constants — extend without touching components.
export const COMPLAINT_CATEGORIES = [
  "Pothole",
  "Garbage Overflow",
  "Broken Street Light",
  "Drainage Blockage",
  "Water Leakage",
  "Road Damage",
  "Other",
] as const;

export const COMPLAINT_STATUSES = [
  "Pending",
  "In Progress",
  "Resolved",
  "Rejected",
] as const;

export const COMPLAINT_PRIORITIES = ["Low", "Medium", "High"] as const;

export type ComplaintCategory = (typeof COMPLAINT_CATEGORIES)[number];
export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];
export type ComplaintPriority = (typeof COMPLAINT_PRIORITIES)[number];

export const STATUS_COLORS: Record<ComplaintStatus, string> = {
  Pending: "bg-warning/15 text-warning-foreground border-warning/30",
  "In Progress": "bg-info/15 text-info border-info/30",
  Resolved: "bg-success/15 text-success border-success/30",
  Rejected: "bg-destructive/15 text-destructive border-destructive/30",
};

export const PRIORITY_COLORS: Record<ComplaintPriority, string> = {
  Low: "bg-muted text-muted-foreground",
  Medium: "bg-info/15 text-info",
  High: "bg-destructive/15 text-destructive",
};
