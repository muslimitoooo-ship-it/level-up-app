"use client";

import { useState, type FormEvent } from "react";
import {
  Check,
  Cloud,
  CloudOff,
  LogOut,
  RefreshCw,
} from "lucide-react";
import { useRpg } from "@/components/RpgProvider";

function formatSyncTime(iso: string | null): string {
  if (!iso) return "Not synced yet";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "Just now";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(dt);
}

export function CloudSyncCard() {
  const { cloudSync } = useRpg();

  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const isSignedIn = Boolean(cloudSync.userEmail);
  const isSyncing = cloudSync.status === "syncing";

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 6) {
      setFeedback({
        kind: "error",
        text: "Enter a valid email and a password of at least 6 characters.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    const res =
      authMode === "signin"
        ? await cloudSync.signIn(email, password)
        : await cloudSync.signUp(email, password);

    setSubmitting(false);

    if (res.ok) {
      setPassword("");
      setFeedback({
        kind: "success",
        text: res.message ?? "Authenticated successfully.",
      });
    } else {
      setFeedback({
        kind: "error",
        text: res.message ?? "Authentication failed. Please try again.",
      });
    }
  };

  const renderStatusBadge = () => {
    if (cloudSync.status === "synced" && isSignedIn) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-400/12 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
          <Check className="h-3 w-3" strokeWidth={2.6} />
          <span>Cloud Synced</span>
        </span>
      );
    }

    if (isSyncing) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/35 bg-sky-400/12 px-2.5 py-1 font-mono text-[10px] font-bold text-sky-700 dark:text-sky-300">
          <RefreshCw className="h-3 w-3 animate-spin" />
          <span>Syncing...</span>
        </span>
      );
    }

    if (cloudSync.status === "error" && isSignedIn) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/35 bg-rose-400/12 px-2.5 py-1 font-mono text-[10px] font-bold text-rose-700 dark:text-rose-300">
          <span>Sync Error</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 bg-slate-100/90 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
        <span>Local Mode</span>
      </span>
    );
  };

  return (
    <section
      aria-label="Cloud Sync"
      className="surface-card rounded-3xl p-4 transition-colors duration-200"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
              isSignedIn
                ? "border-emerald-400/35 bg-emerald-400/12 text-emerald-500 dark:text-emerald-400"
                : "border-sky-400/35 bg-sky-400/12 text-sky-500 dark:text-sky-400"
            }`}
          >
            {cloudSync.configured ? (
              <Cloud className="h-4 w-4" />
            ) : (
              <CloudOff className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
              Cloud Sync (PC ↔ iPhone)
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {cloudSync.configured
                ? isSignedIn
                  ? "Auto-syncs on changes & app resume"
                  : "Sign in to sync across devices"
                : "Offline-first storage active"}
            </p>
          </div>
        </div>

        <div className="shrink-0">{renderStatusBadge()}</div>
      </div>

      {/* State 1: Supabase env vars not configured (Graceful Local Mode) */}
      {!cloudSync.configured ? (
        <div className="mt-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-white/8 dark:bg-white/[0.025] dark:text-slate-300">
          <p>
            Running smoothly in <strong className="text-slate-900 dark:text-slate-100">Local Mode</strong>{" "}
            using on-device storage. All XP, quests, focus sessions, and
            trophies save automatically offline.
          </p>
          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            To enable optional cross-device sync, follow{" "}
            <code className="rounded bg-slate-200/80 px-1 py-0.5 font-mono text-[10px] text-slate-800 dark:bg-white/10 dark:text-slate-200">
              SUPABASE_SETUP.md
            </code>{" "}
            and add your Supabase environment variables.
          </p>
        </div>
      ) : isSignedIn ? (
        /* State 2: Signed In */
        <div className="mt-3.5 space-y-3">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 dark:border-white/8 dark:bg-white/[0.03]">
            <p className="truncate font-mono text-xs font-semibold text-slate-800 dark:text-slate-100">
              {cloudSync.userEmail}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Last synced: {formatSyncTime(cloudSync.lastSyncedAt)}
            </p>
          </div>

          {cloudSync.errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-rose-400/35 bg-rose-400/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              {cloudSync.errorMessage}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isSyncing}
              onClick={() => void cloudSync.syncNow()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-3 py-2.5 text-xs font-bold text-white shadow-[0_0_18px_-4px_rgba(56,189,248,0.6)] transition-all hover:bg-sky-400 active:scale-[0.98] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
              />
              <span>{isSyncing ? "Syncing..." : "Sync Now"}</span>
            </button>

            <button
              type="button"
              onClick={() => void cloudSync.signOut()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-50 active:scale-[0.98] dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.09]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      ) : (
        /* State 3: Configured, Signed Out (Email + Password Form) */
        <div className="mt-3.5">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-[#0B0F19]/80">
            <button
              type="button"
              onClick={() => {
                setAuthMode("signin");
                setFeedback(null);
              }}
              className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
                authMode === "signin"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-[#1A2540] dark:text-slate-50"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("signup");
                setFeedback(null);
              }}
              className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
                authMode === "signup"
                  ? "bg-white text-slate-900 shadow-xs dark:bg-[#1A2540] dark:text-slate-50"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Sign Up
            </button>
          </div>

          {feedback && (
            <div
              role="status"
              className={`mt-3 rounded-xl border px-3 py-2 text-xs font-medium ${
                feedback.kind === "success"
                  ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-700 dark:text-emerald-300"
                  : "border-rose-400/35 bg-rose-400/10 text-rose-700 dark:text-rose-300"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="mt-3 space-y-2.5">
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors focus:border-sky-400 dark:border-white/12 dark:bg-[#0B0F19] dark:text-slate-50"
            />
            <input
              type="password"
              required
              minLength={6}
              autoComplete={
                authMode === "signin" ? "current-password" : "new-password"
              }
              placeholder="Password (min. 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors focus:border-sky-400 dark:border-white/12 dark:bg-[#0B0F19] dark:text-slate-50"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-sky-500 py-2.5 text-xs font-bold text-white shadow-[0_0_20px_-4px_rgba(56,189,248,0.65)] transition-all hover:bg-sky-400 active:scale-[0.98] disabled:opacity-60"
            >
              {submitting
                ? "Connecting..."
                : authMode === "signin"
                  ? "Sign In & Sync"
                  : "Create Sync Account"}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
