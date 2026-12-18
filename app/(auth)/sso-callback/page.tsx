"use client";
import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";
export default function GoogleCallback() {
  return (
    <>
      <p role="status">Completing sign in…</p>
      <AuthenticateWithRedirectCallback
        signInFallbackRedirectUrl="/dashboard"
        signUpFallbackRedirectUrl="/dashboard"
      />
    </>
  );
}
