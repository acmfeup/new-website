import { createAuthClient } from "better-auth/react";
import { API_URL } from "./api";

export const authClient = createAuthClient({ baseURL: API_URL });

export function signInWithGoogle() {
  return authClient.signIn.social({
    provider: "google",
    callbackURL: `${window.location.origin}/hub`,
    errorCallbackURL: `${window.location.origin}/login`,
  });
}

export function getAuthErrorMessage(code: string | null): string | null {
  if (!code) return null;
  if (code === "signup_disabled") {
    return "Your account isn't registered yet. Ask the Board to add you.";
  }
  return "Couldn't sign in. Try again.";
}
