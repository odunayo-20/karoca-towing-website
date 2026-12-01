/** Admin portal wording: team. */
const team = {
  title: "Team",
  description: "Everyone who can sign in: our staff and business customers' users.",
  columns: {
    person: "Person",
    role: "Role",
    belongsTo: "Belongs to",
    access: "Access",
    added: "Added",
    actions: "Actions",
  },
  you: "(you)",
  ourStaff: "Our staff",
  active: "Active",
  turnedOff: "Turned off",
  addTitle: "Add a user",
  addDescription: "They sign in at /sign-in with this email and password.",
  roles: {
    admin: "Admin",
    dispatcher: "Dispatcher",
    viewer: "Viewer",
  },
} as const;

export default team;
