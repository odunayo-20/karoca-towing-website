/** Admin portal wording: account page and password form. */
const auth = {
  back: "Back",
  title: "Account",
  changePasswordHeading: "Change your password",
  fields: {
    current: "Current password",
    next: "New password",
    nextHint: "At least 12 characters",
    confirm: "New password again",
  },
  submit: "Change password",
  errors: {
    notSignedIn: "You are not signed in.",
    tooMany: "Too many attempts. Wait a few minutes and try again.",
    checkDetails: "Check the details.",
    currentRequired: "Enter your current password.",
    tooShort: "The new password needs at least 12 characters.",
    mismatch: "The two new passwords do not match.",
    reused: "Choose a password you have not used just now.",
    wrongCurrent: "Your current password is not right.",
  },
  changed: "Your password was changed. Other browsers were signed out.",
} as const;

export default auth;
