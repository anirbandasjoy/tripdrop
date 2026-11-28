/** User-facing sign-in messages; never reveals whether an email address has an account. */
export function signInErrorMessage(error: { status: number; message?: string | null }) {
  if (error.status === 429) return "Too many attempts. Please wait a minute and try again.";
  if (error.status === 403) return error.message ?? "Your account has been suspended.";
  return "Incorrect email or password.";
}

export function initialSignInNotice(flags: { banned?: boolean; sessionExpired: boolean }) {
  if (flags.banned) return "Your account has been suspended. Contact the trip organiser.";
  if (flags.sessionExpired) return "Your session has expired. Please sign in again.";
  return null;
}
