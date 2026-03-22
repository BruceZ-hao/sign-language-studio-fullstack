import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { BookOpen, Hand, LayoutDashboard, Sparkles } from "lucide-react";
import { AuthStatus } from "@/components/layout/auth-status";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sign Language Studio",
  description: "用 3D 动画、实时纠错和循序课程学习手语。"
};

const links = [
  { href: "/", label: "首页", icon: Sparkles },
  { href: "/tracks", label: "学习体系", icon: Hand },
  { href: "/lessons", label: "课程", icon: BookOpen },
  { href: "/progress", label: "学习中心", icon: LayoutDashboard }
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="mx-auto min-h-screen max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          <header className="sticky top-0 z-50 pt-4">
            <div className="card-surface rounded-[2rem] px-4 py-4 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link href="/" className="flex items-center gap-3 font-display text-lg font-semibold text-ink-900">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lagoon-500 text-white shadow-soft">
                    <Hand className="h-5 w-5" />
                  </span>
                  <span>
                    Sign Language Studio
                    <span className="ml-3 rounded-full bg-coral-100 px-2 py-1 text-xs font-medium text-coral-500">
                      MVP
                    </span>
                  </span>
                </Link>

                <nav className="hidden items-center gap-2 md:flex">
                  {links.map(({ href, label, icon: Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white hover:text-ink-900"
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </Link>
                  ))}
                </nav>

                <AuthStatus />
              </div>

              <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 md:hidden">
                {links.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-700 transition hover:text-lagoon-700"
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
          </header>
          <main className="pt-8">{children}</main>
          <footer className="mt-12 rounded-[2rem] border border-white/60 bg-white/70 px-6 py-8 text-sm text-slate-600 shadow-soft">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <p>为大众初学者设计的手语学习体验，支持 3D 动画示范、摄像头练习与进度追踪。</p>
              <p>建议使用较新的 Chrome / Edge 浏览器打开练习模式。</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}