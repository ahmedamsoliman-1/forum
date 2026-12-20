"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, Lock, Mail } from "lucide-react";

type FirebaseConfig = {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  appId?: string;
};

function friendly(error: unknown): string {
  const code = (error as { code?: string })?.code ?? "";
  const message = error instanceof Error ? error.message : String(error);

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Wrong email or password.";
    case "auth/invalid-email":
      return "That email address doesn’t look right.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a minute and try again.";
    case "auth/popup-blocked":
      return "The pop-up was blocked. Allow pop-ups for this site and retry.";
    case "auth/popup-closed-by-user":
      return "Sign-in pop-up was closed.";
    case "auth/unauthorized-domain":
      return "This domain isn’t authorised in Firebase Auth yet. Add it under Authentication → Settings → Authorized domains.";
    case "auth/operation-not-allowed":
      return "This sign-in method is disabled in the Firebase project.";
    default:
      return message || "Sign-in failed.";
  }
}

export function LoginForm({
  firebase,
  passwordEnabled,
  next,
}: {
  firebase: FirebaseConfig;
  passwordEnabled: boolean;
  next: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [instancePassword, setInstancePassword] = useState("");
  const [busy, setBusy] = useState<null | "email" | "google" | "password">(null);
  const [error, setError] = useState<string | null>(null);

  const firebaseReady = Boolean(
    firebase.apiKey && firebase.authDomain && firebase.projectId && firebase.appId,
  );

  function finish() {
    router.push(next);
    router.refresh();
  }

  async function firebaseAuth() {
    const [{ initializeApp, getApps, getApp }, auth] = await Promise.all([
      import("firebase/app"),
      import("firebase/auth"),
    ]);
    const app = getApps().length
      ? getApp()
      : initializeApp({
          apiKey: firebase.apiKey,
          authDomain: firebase.authDomain,
          projectId: firebase.projectId,
          appId: firebase.appId,
        });
    return { auth: auth.getAuth(app), mod: auth };
  }

  async function exchange(idToken: string) {
    const response = await fetch("/api/auth/firebase", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) throw new Error(data.error ?? "Sign-in was rejected.");
  }

  async function signInEmail(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy("email");
    try {
      const { auth, mod } = await firebaseAuth();
      const credential = await mod.signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      await exchange(await credential.user.getIdToken());
      finish();
    } catch (caught) {
      setError(friendly(caught));
    } finally {
      setBusy(null);
    }
  }

  async function signInGoogle() {
    setError(null);
    setBusy("google");
    try {
      const { auth, mod } = await firebaseAuth();
      const provider = new mod.GoogleAuthProvider();
      const credential = await mod.signInWithPopup(auth, provider);
      await exchange(await credential.user.getIdToken());
      finish();
    } catch (caught) {
      setError(friendly(caught));
    } finally {
      setBusy(null);
    }
  }

  async function signInPassword(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy("password");
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password: instancePassword }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Wrong password.");
      finish();
    } catch (caught) {
      setError(friendly(caught));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="card relative overflow-hidden p-6">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/55 to-transparent"
      />
      {firebaseReady ? (
        <>
          <form onSubmit={signInEmail} className="space-y-3">
            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-faint" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="input pl-9"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-faint" />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="input pl-9"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary h-10 w-full"
              disabled={busy !== null}
            >
              {busy === "email" ? <Loader2 className="size-4 animate-spin" /> : null}
              Sign in
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-wide text-faint">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={signInGoogle}
            className="btn h-10 w-full"
            disabled={busy !== null}
          >
            {busy === "google" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.9-.1-1.5-.2-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.3 3.8l-.1.1 3.4 2.6.2.1c2.1-2 3.8-4.9 3.8-8.5Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.1 0 5.7-1 7.6-2.8l-3.6-2.8c-1 .7-2.3 1.2-4 1.2-3 0-5.6-2-6.5-4.8l-.1.1-3.5 2.7v.1C3.8 21.3 7.6 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.5 14.8c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3v-.1L1.9 7.3h-.1A11.9 11.9 0 0 0 .5 12.5c0 1.9.5 3.7 1.3 5.2l3.7-2.9Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.9c2.1 0 3.6.9 4.4 1.7l3.2-3.1C17.7 1.6 15.1.5 12 .5 7.6.5 3.8 3.2 1.8 7.3l3.7 2.8C6.4 6.9 9 4.9 12 4.9Z"
                />
              </svg>
            )}
            Continue with Google
          </button>
        </>
      ) : (
        <p className="text-[13px] text-muted">
          Firebase web config is not set on this instance, so account sign-in is
          unavailable{passwordEnabled ? " — use the instance password below." : "."}
        </p>
      )}

      {passwordEnabled ? (
        <>
          <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-wide text-faint">
            <span className="h-px flex-1 bg-line" />
            instance password
            <span className="h-px flex-1 bg-line" />
          </div>
          <form onSubmit={signInPassword} className="space-y-3">
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-faint" />
              <input
                type="password"
                value={instancePassword}
                onChange={(event) => setInstancePassword(event.target.value)}
                className="input pl-9"
                placeholder="ADMIN_PASSWORD"
                autoComplete="off"
                required
              />
            </div>
            <button
              type="submit"
              className="btn h-10 w-full"
              disabled={busy !== null}
            >
              {busy === "password" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              Unlock with password
            </button>
          </form>
        </>
      ) : null}

      {error ? (
        <p className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] leading-relaxed text-rose-700 dark:text-rose-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
