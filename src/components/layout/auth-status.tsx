"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import type { Session } from "next-auth";
import { getSession, signOut } from "next-auth/react";
import { LoaderCircle, LogOut, Sparkles } from "lucide-react";

export function AuthStatus() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let disposed = false;

    async function loadSession() {
      try {
        const nextSession = await getSession();
        if (!disposed) {
          setSession(nextSession);
        }
      } catch {
        if (!disposed) {
          setSession(null);
        }
      }
    }

    loadSession();

    return () => {
      disposed = true;
    };
  }, []);

  if (session === undefined) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-4 py-2 text-sm font-medium text-slate-500">
        <LoaderCircle className="h-4 w-4 animate-spin text-lagoon-700" />
        正在检查登录状态
      </div>
    );
  }

  if (!session?.user) {
    return (
      <Link
        href="/signin"
        className="rounded-full bg-ink-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink-900/90"
      >
        登录保存进度
      </Link>
    );
  }

  const label = session.user.name || session.user.email || "已登录用户";

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/progress"
        className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/85 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
      >
        <Sparkles className="h-4 w-4 text-coral-500" />
        <span className="hidden max-w-[11rem] truncate sm:inline">{label}</span>
        <span className="sm:hidden">已登录</span>
      </Link>
      <button
        type="button"
        onClick={() =>
          startTransition(async () => {
            await signOut({ callbackUrl: "/" });
          })
        }
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-coral-200 hover:text-coral-500 disabled:cursor-not-allowed disabled:opacity-70"
        disabled={isPending}
      >
        {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
        <span className="hidden sm:inline">退出</span>
      </button>
    </div>
  );
}
