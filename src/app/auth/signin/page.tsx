"use client";

import { signIn, useSession } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

function SignInContent() {
  const { status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/listings";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  async function handleSignIn() {
    setLoading(true);
    setError(null);
    try {
      await signIn("github", { callbackUrl });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign in failed. Check the terminal for errors.");
      setLoading(false);
    }
  }

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={24} className="animate-spin text-gray-500" />
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-24 text-center">
      <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center mx-auto mb-6">
        <svg width="20" height="20" viewBox="0 0 14 14" fill="none">
          <path d="M2 7L6 3L10 7L6 11L2 7Z" fill="white" fillOpacity="0.9" />
          <path d="M6 7L10 3L14 7L10 11L6 7Z" fill="white" fillOpacity="0.5" />
        </svg>
      </div>

      <h1 className="text-2xl font-bold text-white mb-2">Sign in to TokenFlow</h1>
      <p className="text-gray-400 text-sm mb-8">
        Connect your GitHub account to buy or sell AI API credits
      </p>

      <button
        onClick={handleSignIn}
        disabled={loading}
        className="btn-primary w-full flex items-center justify-center gap-3 py-3 text-base"
      >
        {loading ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <svg height="20" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
        )}
        {loading ? "Redirecting…" : "Continue with GitHub"}
      </button>

      {error && (
        <p className="text-sm text-red-400 mt-4 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <p className="text-xs text-gray-600 mt-6">
        By signing in, you agree to our terms of service and escrow policy.
      </p>

      <div className="mt-6 text-xs text-gray-600">
        Having trouble?{" "}
        <a
          href="/api/auth/signin"
          className="text-indigo-400 hover:underline"
        >
          Try the default sign-in page
        </a>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInContent />
    </Suspense>
  );
}
