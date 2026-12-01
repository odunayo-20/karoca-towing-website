/** Admin portal wording shared by many screens. */
const common = {
  language: "Language",
  time: {
    justNow: "just now",
    minutesAgo: "{n} min ago",
    hoursAgo: "{n} h ago",
    daysAgo: "{n} d ago",
  },
  status: {
    new: "New",
    assigned: "Assigned",
    en_route: "On the way",
    arrived: "Arrived",
    completed: "Complete",
    cancelled: "Cancelled",
  },
  statusAction: {
    new: "Mark assigned",
    assigned: "Mark on the way",
    en_route: "Mark arrived",
    arrived: "Mark complete",
    completed: "",
    cancelled: "",
  },
  source: {
    website: "Website",
    phone: "Phone",
    business: "Business",
  },
} as const;

export default common;
