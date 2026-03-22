"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Session } from "next-auth";
import { getSession } from "next-auth/react";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Gauge,
  LayoutDashboard,
  LogIn,
  RefreshCcw,
  Sparkles,
  Target,
  Trophy,
  UserRound
} from "lucide-react";
import { ProgressSummary } from "@/lib/types";

type ProgressDashboardProps = {
  initialProgress: ProgressSummary;
};

export function ProgressDashboard({ initialProgress }: ProgressDashboardProps) {
  const [progress, setProgress] = useState(initialProgress);
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const ringProgress = `${Math.min(360, (progress.completionRate / 100) * 360)}deg`;
  const ringStyle = { ["--ring-progress" as string]: ringProgress } as CSSProperties;

  useEffect(() => {
    let disposed = false;

    async function refreshProgress() {
      try {
        const response = await fetch("/api/progress", { cache: "no-store" });
        if (!response.ok) {
          return;
        }

        const nextProgress = (await response.json()) as ProgressSummary;
        if (!disposed) {
          setProgress(nextProgress);
        }
      } catch {
        // Keep the server-rendered fallback when the request fails.
      }
    }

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

    refreshProgress();
    loadSession();

    return () => {
      disposed = true;
    };
  }, []);

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/progress", { cache: "no-store" });
      if (!response.ok) {
        return;
      }

      const nextProgress = (await response.json()) as ProgressSummary;
      setProgress(nextProgress);
    } finally {
      setIsRefreshing(false);
    }
  }

  const recentAverage = useMemo(() => {
    if (progress.recentResults.length === 0) {
      return 0;
    }

    const total = progress.recentResults.reduce((sum, item) => sum + item.overallScore, 0);
    return Math.round(total / progress.recentResults.length);
  }, [progress.recentResults]);

  const passedCount = useMemo(() => progress.recentResults.filter((item) => item.passed).length, [progress.recentResults]);
  const momentum = deriveMomentum(progress, recentAverage);
  const actionItems = deriveActionItems(progress, session);

  return (
    <div className="space-y-8">
      <section className="mesh-bg card-surface rounded-[2.4rem] p-8 lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-lagoon-700">学习中心</p>
            <h1 className="section-title mt-2 text-4xl font-semibold text-ink-900">你的手语学习进度</h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
              登录后这里会自动拉取你的最新练习记录、连续学习天数和推荐下一课。未登录时会先展示访客版示例进度。
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <StatusTag icon={LayoutDashboard} label={`已完成 ${progress.completedLessons} / ${progress.totalLessons}`} tone="lagoon" />
              <StatusTag icon={Flame} label={`连续 ${progress.streakDays} 天`} tone="coral" />
              <StatusTag icon={Gauge} label={recentAverage > 0 ? `最近平均 ${recentAverage} 分` : "等待首条成绩"} tone="ink" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
            >
              <RefreshCcw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
              刷新进度
            </button>
            <div className="flex h-36 w-36 items-center justify-center rounded-full bg-white/90 shadow-soft">
              <div className="score-ring flex h-28 w-28 items-center justify-center rounded-full" style={ringStyle}>
                <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-[#fdf8f1]">
                  <span className="text-2xl font-semibold text-ink-900">{progress.completionRate}%</span>
                  <span className="text-xs text-slate-500">完成率</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-[1.7rem] bg-white/80 px-5 py-4 shadow-soft">
          {session === undefined ? (
            <div className="text-sm text-slate-500">正在识别当前账号状态...</div>
          ) : session?.user ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lagoon-50 text-lagoon-700">
                  <UserRound className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-semibold text-ink-900">当前已登录</div>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {session.user.email ?? session.user.name ?? "当前账号"} 的练习结果会自动同步到学习中心。
                  </p>
                </div>
              </div>
              <Link
                href="/lessons"
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
              >
                继续课程
              </Link>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-coral-100 text-coral-500">
                  <LogIn className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-semibold text-ink-900">当前展示的是访客示例进度</div>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    登录后即可保存真实练习记录、连续学习天数和推荐下一课结果。
                  </p>
                </div>
              </div>
              <Link
                href="/signin"
                className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink-900/90"
              >
                登录保存进度
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.85fr,1.15fr]">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <InfoCard icon={LayoutDashboard} label="已完成课程" value={`${progress.completedLessons} / ${progress.totalLessons}`} />
            <InfoCard icon={Flame} label="连续学习天数" value={`${progress.streakDays} 天`} />
            <InfoCard icon={Trophy} label="当前体系" value={progress.trackName} />
            <InfoCard icon={Gauge} label="推荐下一课" value={progress.recommendedLesson?.title ?? "已全部完成"} />
          </div>

          <div className="card-surface rounded-[2rem] p-6">
            <div className="flex items-center gap-3 text-coral-500">
              <Sparkles className="h-5 w-5" />
              <h2 className="text-xl font-semibold text-ink-900">学习态势</h2>
            </div>
            <div className="mt-5 rounded-[1.5rem] bg-white/80 px-5 py-5 shadow-soft">
              <div className="text-2xl font-semibold text-ink-900">{momentum.title}</div>
              <p className="mt-3 text-sm leading-7 text-slate-600">{momentum.description}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <MiniMetric label="最近通过" value={`${passedCount} / ${progress.recentResults.length || 0}`} />
                <MiniMetric label="最近平均分" value={recentAverage > 0 ? `${recentAverage} 分` : "暂无数据"} />
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <div className="card-surface rounded-[2rem] p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.3em] text-coral-500">继续学习</p>
                <h2 className="section-title mt-2 text-3xl font-semibold text-ink-900">
                  {progress.recommendedLesson?.title ?? "本阶段已完成"}
                </h2>
              </div>
              {progress.recommendedLesson ? (
                <Link
                  href={`/lessons/${progress.recommendedLesson.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white"
                >
                  去上课
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : null}
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              {progress.recommendedLesson?.summary ?? "所有入门课都已通过，可以开始规划下一套手语体系或更高难度课程。"}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {progress.recommendedLesson ? (
                <Link
                  href={`/practice/${progress.recommendedLesson.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
                >
                  直接去练习
                  <Target className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/tracks"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
                >
                  查看更多学习路径
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>

          <div className="card-surface rounded-[2rem] p-6">
            <div className="flex items-center gap-3 text-lagoon-700">
              <CheckCircle2 className="h-5 w-5" />
              <h2 className="text-xl font-semibold text-ink-900">接下来做什么</h2>
            </div>
            <div className="mt-5 space-y-3">
              {actionItems.map((item, index) => (
                <div key={item.title} className="rounded-[1.3rem] bg-white/80 px-4 py-4 shadow-soft">
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-900 text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <div className="font-semibold text-ink-900">{item.title}</div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface rounded-[2rem] p-6">
            <div className="flex items-center gap-3 text-lagoon-700">
              <CheckCircle2 className="h-5 w-5" />
              <h2 className="text-xl font-semibold text-ink-900">最近练习记录</h2>
            </div>
            <div className="mt-5 space-y-3">
              {progress.recentResults.length > 0 ? (
                progress.recentResults.map((result) => (
                  <div key={result.sessionId} className="rounded-[1.3rem] bg-white/80 px-4 py-4 shadow-soft">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="font-semibold text-ink-900">{result.lessonTitle}</div>
                        <div className="mt-1 text-sm text-slate-500">完成时间：{new Date(result.completedAt).toLocaleString("zh-CN")}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-semibold text-ink-900">{result.overallScore}</div>
                        <div className={`mt-1 text-sm font-medium ${result.passed ? "text-lagoon-700" : "text-coral-500"}`}>
                          {result.passed ? "已通过" : "建议重练"}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <Link
                        href={`/lessons/${result.lessonId}`}
                        className="text-sm font-semibold text-lagoon-700 transition hover:text-lagoon-800"
                      >
                        回看课程
                      </Link>
                      <Link
                        href={`/practice/${result.lessonId}`}
                        className="text-sm font-semibold text-slate-600 transition hover:text-coral-500"
                      >
                        再练一轮
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-[1.3rem] bg-white/80 px-4 py-5 text-sm leading-6 text-slate-600 shadow-soft">
                  还没有练习记录。去任意课程的练习页做一轮动作，结果就会显示在这里。
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function deriveMomentum(progress: ProgressSummary, recentAverage: number) {
  if (progress.completedLessons === 0) {
    return {
      title: "先完成第一课，建立动作节奏",
      description: "你还在起步阶段。建议直接进入推荐下一课，先把第一节课完整练通，再回来查看学习中心的变化。"
    };
  }

  if (progress.streakDays >= 3 && recentAverage >= 85) {
    return {
      title: "状态很稳，可以继续推进下一单元",
      description: "连续学习和稳定得分正在同时发生。保持现在的节奏，优先把推荐下一课做完，再进入相邻课程。"
    };
  }

  if (progress.recentResults.some((item) => !item.passed)) {
    return {
      title: "先把最近卡住的动作做顺",
      description: "最近有课程还没稳定通过。优先回到最近一条“建议重练”的课程，把手型和动作停顿做稳，整体完成率会提升更快。"
    };
  }

  return {
    title: "节奏已经建立，继续按课推进",
    description: "你已经开始形成稳定的学习路径。保持“看示范 -> 开摄像头 -> 完成一轮”的闭环，会比跳着学更高效。"
  };
}

function deriveActionItems(progress: ProgressSummary, session: Session | null | undefined) {
  if (!session?.user) {
    return [
      {
        title: "登录保存真实进度",
        description: "游客模式适合先体验流程；登录后你每次练习的分数、连续学习天数和推荐下一课都会被保留下来。"
      },
      {
        title: "先完成推荐下一课",
        description: `当前建议先练“${progress.recommendedLesson?.title ?? "第一课"}”，优先建立稳定的入门节奏。`
      },
      {
        title: "把练习页完整走完一次",
        description: "从开始练习到提交结果，完整做完一轮后，再回到学习中心看变化，会更容易理解产品节奏。"
      }
    ];
  }

  return [
    {
      title: progress.recommendedLesson ? `继续完成“${progress.recommendedLesson.title}”` : "进入下一套学习路径",
      description: progress.recommendedLesson
        ? "优先处理系统推荐的下一课，能让你在现有动作基础上自然过渡到下一个单元。"
        : "当前阶段课程已经学完，可以去学习体系页继续规划后续内容。"
    },
    {
      title: progress.recentResults.some((item) => !item.passed) ? "回练最近未通过的动作" : "维持连续学习节奏",
      description: progress.recentResults.some((item) => !item.passed)
        ? "把最近还没通过的动作再做一轮，优先修正手型和结束停顿。"
        : "哪怕每天只完成一课，也能明显提升动作记忆和通过率。"
    },
    {
      title: "每次练习前先看 3D 示范",
      description: "先在课程详情页看慢速和镜像示范，再进入练习页，会比直接开摄像头更稳定。"
    }
  ];
}

function StatusTag({
  icon: Icon,
  label,
  tone
}: {
  icon: typeof LayoutDashboard;
  label: string;
  tone: "lagoon" | "coral" | "ink";
}) {
  const toneClass = {
    lagoon: "bg-lagoon-50 text-lagoon-700",
    coral: "bg-coral-100 text-coral-500",
    ink: "bg-slate-100 text-slate-700"
  }[tone];

  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${toneClass}`}>
      <Icon className="h-4 w-4" />
      {label}
    </span>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value
}: {
  icon: typeof LayoutDashboard;
  label: string;
  value: string;
}) {
  return (
    <div className="card-surface rounded-[1.8rem] p-5">
      <div className="flex items-center gap-3 text-slate-500">
        <Icon className="h-4 w-4 text-coral-500" />
        <span className="text-sm">{label}</span>
      </div>
      <div className="mt-3 text-2xl font-semibold text-ink-900">{value}</div>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.3rem] bg-[#fffaf4] px-4 py-4">
      <div className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</div>
      <div className="mt-2 text-lg font-semibold text-ink-900">{value}</div>
    </div>
  );
}