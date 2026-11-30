/** Shared by the database schema, the validation and the screens. */

export const userRoles = ["admin", "dispatcher", "viewer"] as const;
export type UserRole = (typeof userRoles)[number];

export const jobStatuses = [
  "new",
  "assigned",
  "en_route",
  "arrived",
  "completed",
  "cancelled",
] as const;
export type JobStatus = (typeof jobStatuses)[number];

export const jobSources = ["website", "phone", "business"] as const;
export type JobSource = (typeof jobSources)[number];

export const invoiceStatuses = ["open", "paid"] as const;
export type InvoiceStatus = (typeof invoiceStatuses)[number];

/** Jobs still being worked on. */
export const activeStatuses = [
  "assigned",
  "en_route",
  "arrived",
] as const satisfies readonly JobStatus[];

export const statusLabels: Record<JobStatus, string> = {
  new: "New",
  assigned: "Assigned",
  en_route: "On the way",
  arrived: "Arrived",
  completed: "Complete",
  cancelled: "Cancelled",
};

/** The next step of a job, or null when it is finished. */
export const nextStatus: Record<JobStatus, JobStatus | null> = {
  new: "assigned",
  assigned: "en_route",
  en_route: "arrived",
  arrived: "completed",
  completed: null,
  cancelled: null,
};

export const nextStatusActions: Record<JobStatus, string | null> = {
  new: "Mark assigned",
  assigned: "Mark on the way",
  en_route: "Mark arrived",
  arrived: "Mark complete",
  completed: null,
  cancelled: null,
};

export const sourceLabels: Record<JobSource, string> = {
  website: "Website",
  phone: "Phone",
  business: "Business",
};
