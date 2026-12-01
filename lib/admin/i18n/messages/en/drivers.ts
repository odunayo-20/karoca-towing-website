/** Admin portal wording: drivers. */
const drivers = {
  title: "Drivers",
  description: "Who can be assigned to a job, and what is on their plate now.",
  emptyTitle: "No drivers yet",
  emptyAdmin: "Add your drivers with the form. Then you can assign one to each job.",
  emptyStaff: "An administrator adds drivers.",
  columns: {
    driver: "Driver",
    openJobs: "On a job now",
    done30d: "Done, 30 days",
    status: "Status",
    added: "Added",
    actions: "Actions",
  },
  state: {
    onJob: "On a job",
    available: "Available",
    off: "Turned off",
  },
  addTitle: "Add a driver",
  addDescription: "They appear in the driver menu on every job.",
} as const;

export default drivers;
