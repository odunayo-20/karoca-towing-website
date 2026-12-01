/** Admin portal wording: businesses. */
const businesses = {
  title: "Businesses",
  description: "Insurers, fleets and garages that book and are invoiced through the business area.",
  emptyTitle: "No business customers yet",
  emptyAdmin: "Add the first one with the form, then add their users under Team.",
  emptyOther: "An administrator adds business customers.",
  columns: {
    business: "Business",
    users: "Users",
    jobs30d: "Jobs, 30 days",
    arrivalTarget: "Arrival target",
    openBalance: "Open balance",
    since: "Since",
  },
  none: "None",
  minutes: "{n} min",
  addTitle: "Add a business",
  addDescription: "Then add their users under Team.",
} as const;

export default businesses;
