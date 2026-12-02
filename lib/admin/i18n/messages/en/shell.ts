/** Admin portal wording: shell, navigation, alerts and shared console parts. */
const shell = {
  nav: {
    label: "Main",
    groups: {
      operations: "Operations",
      customers: "Customers",
      finance: "Finance",
      admin: "Admin",
    },
    items: {
      overview: "Overview",
      analytics: "Analytics",
      jobs: "Jobs",
      board: "Dispatch board",
      drivers: "Drivers",
      businesses: "Businesses",
      leads: "Demo requests",
      invoices: "Invoices",
      team: "Team",
    },
    waiting: "{count} waiting, ",
  },
  menu: "Menu",
  closeMenu: "Close menu",
  search: {
    label: "Search jobs by number, name, phone, plate or address",
    placeholder: "Search jobs, phones, plates…",
  },
  account: {
    title: "Your account and password",
    link: "{role} · Account",
  },
  roles: {
    admin: "admin",
    dispatcher: "dispatcher",
    viewer: "viewer",
  },
  signOut: "Sign out",
  loading: "Loading…",
  live: "Live",
  late: "Late",
  delta: {
    noChange: "No change {label}",
    versusZero: "{current} vs 0 {label}",
    up: "{percent}% up {label}",
    down: "{percent}% down {label}",
  },
  alert: {
    soundOnTitle: "Sound alerts are on",
    soundOffTitle: "Turn on sound alerts for new jobs",
    soundOn: "Sound on",
    soundOff: "Sound off",
    soundAlerts: "Sound alerts",
    newJobOne: "{count} new job is waiting for a driver",
    newJobMany: "{count} new jobs are waiting for a driver",
  },
} as const;

export default shell;
