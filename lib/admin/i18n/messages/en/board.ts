/** Admin portal wording: board. */
const board = {
  title: "Dispatch board",
  description: "Every open job by stage. Drag a card to a later column, or use the button on it.",
  empty: "Nothing here",
  late: "Late · {minutes} min",
  minutes: "{minutes} min",
  call: "Call",
  onlyForward: "A job can only move forward.",
} as const;

export default board;
