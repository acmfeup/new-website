"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { authClient, getAuthErrorMessage, signInWithGoogle } from "@/lib/auth";

export default function LoginCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = authClient.useSession();
  const [signingIn, setSigningIn] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user) {
      router.replace("/hub");
    }
  }, [session, router]);

  const errorMessage =
    submitError ?? getAuthErrorMessage(searchParams.get("error"));

  async function handleSignIn() {
    setSigningIn(true);
    setSubmitError(null);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setSubmitError(getAuthErrorMessage(error.code ?? "sign_in_failed"));
        setSigningIn(false);
      }
    } catch {
      setSubmitError("Couldn't reach the server. Please try again.");
      setSigningIn(false);
    }
  }

  return (
    <Card className="w-full max-w-sm gap-4 text-center">
      <CardHeader>
        <h1 className="text-xl font-semibold">ACM FEUP Hub</h1>
        <CardDescription>Use your @acmfeup.eu account.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button className="w-full" disabled={signingIn} onClick={handleSignIn}>
          {signingIn ? "Redirecting to Google..." : "Sign in with Google"}
        </Button>

        {errorMessage && (
          <p role="alert" className="text-sm font-medium">
            {errorMessage}
          </p>
        )}
      </CardContent>
      <CardFooter className="justify-center">
        <Link
          href="/"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          Back to acmfeup.eu
        </Link>
      </CardFooter>
    </Card>
  );
}
