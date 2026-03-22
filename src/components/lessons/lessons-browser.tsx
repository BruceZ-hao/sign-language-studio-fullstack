"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, CircleDashed, Filter, Layers3, Search, Sparkles } from "lucide-react";
import { categoryDescriptions, categoryLabels, difficultyLabels, lessonProgressState } from "@/lib/course-ui";
import { LessonSummary, ProgressSnapshot } from "@/lib/types";
import { LessonCard } from "@/components/lessons/lesson-card";

type LessonWithProgress = LessonSummary & { progress?: ProgressSnapshot | null };

type LessonsBrowserProps = {
  initialLessons: LessonWithProgress[];
  trackId?: string;
};

type StatusFilter = "all" | "not-started" | "in-progress" | "passed";

const statusFilterLabels: Record<StatusFilter, string> = {
  all: "全部课程",
  "not-started": "未开始",
  "in-progress": "练习中",
  passed: "已通过"
};

export function LessonsBrowser({ initialLessons, trackId }: LessonsBrowserProps) {
  const [lessons, setLessons] = useState(initialLessons);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<LessonSummary["difficulty"] | "all">("all");

  useEffect(() => {
    let disposed = false;

    async function refreshLessons() {
      try {
        const response = await fetch(trackId ? `/api/lessons?trackId=${trackId}` : "/api/lessons", { cache: "no-store" });
        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as { lessons: LessonWithProgress[] };
        if (!disposed) {
          setLessons(data.lessons);
        }
      } catch {
        // Keep the server-rendered list when the request fails.
      }
    }

    refreshLessons();

    return () => {
      disposed = true;
    };
  }, [trackId]);

  const hasProgressData = useMemo(() => lessons.some((lesson) => Boolean(lesson.progress)), [lessons]);
  const normalizedQuery = query.trim().toLowerCase();

  const filteredLessons = useMemo(
    () =>
      lessons.filter((lesson) => {
        const matchesQuery =
          normalizedQuery.length === 0 ||
          lesson.title.toLowerCase().includes(normalizedQuery) ||
          lesson.subtitle.toLowerCase().includes(normalizedQuery) ||
          lesson.vocabulary.some((item) => item.toLowerCase().includes(normalizedQuery));
        const matchesStatus = statusFilter === "all" || lessonProgressState(lesson.progress) === statusFilter;
        const matchesDifficulty = difficultyFilter === "all" || lesson.difficulty === difficultyFilter;

        return matchesQuery && matchesStatus && matchesDifficulty;
      }),
    [difficultyFilter, lessons, normalizedQuery, statusFilter]
  );

  const grouped = useMemo(
    () =>
      Object.entries(
        filteredLessons.reduce<Record<string, LessonWithProgress[]>>((accumulator, lesson) => {
          const key = lesson.category;
          accumulator[key] = accumulator[key] ?? [];
          accumulator[key].push(lesson);
          return accumulator;
        }, {})
      ),
    [filteredLessons]
  );

  const passedCount = useMemo(
    () => lessons.filter((lesson) => lessonProgressState(lesson.progress) === "passed").length,
    [lessons]
  );
  const inProgressCount = useMemo(
    () => lessons.filter((lesson) => lessonProgressState(lesson.progress) === "in-progress").length,
    [lessons]
  );
  const remainingCount = lessons.length - passedCount;

  return (
    <section className="grid gap-6 lg:grid-cols-[0.34fr,0.66fr]">
      <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
        <div className="card-surface rounded-[2rem] p-6">
          <div className="flex items-center gap-3 text-coral-500">
            <Filter className="h-5 w-5" />
            <h2 className="text-lg font-semibold text-ink-900">筛选与导航</h2>
          </div>

          <label className="mt-5 block text-sm font-semibold text-ink-900">
            搜索课程
            <span className="relative mt-3 block">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索词汇、标题或动作"
                className="w-full rounded-full border border-slate-200 bg-white px-11 py-3 text-sm text-ink-900 outline-none transition focus:border-lagoon-400"
              />
            </span>
          </label>

          <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <SummaryPill label="当前可见" value={`${filteredLessons.length} 节`} tone="lagoon" />
            <SummaryPill label="已通过" value={`${passedCount} 节`} tone="ink" />
            <SummaryPill label="待推进" value={`${remainingCount} 节`} tone="coral" />
          </div>

          {hasProgressData ? (
            <div className="mt-6">
              <div className="text-sm font-semibold text-ink-900">按学习状态</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(Object.keys(statusFilterLabels) as StatusFilter[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setStatusFilter(option)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      statusFilter === option
                        ? "bg-ink-900 text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:border-lagoon-200 hover:text-lagoon-700"
                    }`}
                  >
                    {statusFilterLabels[option]}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-[1.5rem] bg-white/80 px-4 py-4 text-sm leading-6 text-slate-600 shadow-soft">
              游客模式下可先浏览全部课程；登录后这里会自动显示“已通过”和“练习中”的状态筛选。
            </div>
          )}

          <div className="mt-6">
            <div className="text-sm font-semibold text-ink-900">按难度</div>
            <div className="mt-3 flex flex-wrap gap-2">
              <FilterChip active={difficultyFilter === "all"} label="全部难度" onClick={() => setDifficultyFilter("all")} />
              {(Object.keys(difficultyLabels) as LessonSummary["difficulty"][]).map((difficulty) => (
                <FilterChip
                  key={difficulty}
                  active={difficultyFilter === difficulty}
                  label={difficultyLabels[difficulty]}
                  onClick={() => setDifficultyFilter(difficulty)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="card-surface rounded-[2rem] p-6">
          <div className="flex items-center gap-3 text-lagoon-700">
            <Layers3 className="h-5 w-5" />
            <h2 className="text-lg font-semibold text-ink-900">单元索引</h2>
          </div>
          <div className="mt-5 space-y-3">
            {grouped.length > 0 ? (
              grouped.map(([category, items]) => (
                <a
                  key={category}
                  href={`#${category.toLowerCase()}`}
                  className="flex items-center justify-between rounded-[1.4rem] bg-white/80 px-4 py-3 text-sm font-medium text-slate-700 shadow-soft transition hover:text-lagoon-700"
                >
                  <span>{categoryLabels[category as keyof typeof categoryLabels]}</span>
                  <span>{items.length} 节</span>
                </a>
              ))
            ) : (
              <div className="rounded-[1.4rem] bg-white/80 px-4 py-4 text-sm leading-6 text-slate-600 shadow-soft">
                没有匹配到课程。试着清空搜索词，或者切回“全部难度 / 全部课程”。
              </div>
            )}
          </div>

          <div className="mt-5 rounded-[1.5rem] bg-gradient-to-br from-lagoon-100 via-white to-coral-100 px-4 py-4 shadow-soft">
            <div className="flex items-center gap-2 text-sm font-semibold text-lagoon-700">
              <Sparkles className="h-4 w-4" />
              推荐节奏
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              先从“问候”建立动作感觉，再进入“数字”和“日常”单元，最后用“基础”课补齐空间方向和代词表达。
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <CheckCircle2 className="h-4 w-4 text-lagoon-700" />
              已在练习中：{inProgressCount} 节
            </div>
          </div>
        </div>
      </aside>

      <div className="space-y-10">
        <div className="card-surface rounded-[1.8rem] px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <div>
              当前展示 <span className="font-semibold text-ink-900">{filteredLessons.length}</span> 节课程
              {normalizedQuery ? (
                <span>
                  ，匹配关键词 <span className="font-semibold text-lagoon-700">“{query.trim()}”</span>
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              {statusFilter !== "all" ? <ActiveTag label={statusFilterLabels[statusFilter]} /> : null}
              {difficultyFilter !== "all" ? <ActiveTag label={difficultyLabels[difficultyFilter]} /> : null}
            </div>
          </div>
        </div>

        {grouped.length > 0 ? (
          grouped.map(([category, items]) => (
            <section key={category} id={category.toLowerCase()} className="space-y-5 scroll-mt-32">
              <div className="flex items-start gap-3">
                <span className="mt-1 flex h-11 w-11 items-center justify-center rounded-full bg-lagoon-50 text-lagoon-700">
                  <Layers3 className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.3em] text-lagoon-700">
                    {categoryLabels[category as keyof typeof categoryLabels]}
                  </p>
                  <h2 className="section-title mt-2 text-3xl font-semibold text-ink-900">
                    {categoryLabels[category as keyof typeof categoryLabels]}单元
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                    {categoryDescriptions[category as keyof typeof categoryDescriptions]}
                  </p>
                </div>
              </div>
              <div className="grid gap-5 xl:grid-cols-2">
                {items.map((lesson) => (
                  <LessonCard key={lesson.id} lesson={lesson} />
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="mesh-bg card-surface rounded-[2rem] p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-coral-100 text-coral-500">
              <CircleDashed className="h-6 w-6" />
            </div>
            <h2 className="section-title mt-5 text-3xl font-semibold text-ink-900">暂时没有符合条件的课程</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">
              你可以换一个关键词，或者把状态与难度筛选恢复为“全部”，继续浏览完整学习路径。
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("all");
                  setDifficultyFilter("all");
                }}
                className="rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-900/90"
              >
                清空筛选
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function SummaryPill({ label, value, tone }: { label: string; value: string; tone: "lagoon" | "coral" | "ink" }) {
  const toneClass = {
    lagoon: "bg-lagoon-50 text-lagoon-700",
    coral: "bg-coral-100 text-coral-500",
    ink: "bg-slate-100 text-slate-700"
  }[tone];

  return (
    <div className="rounded-[1.4rem] bg-white/80 px-4 py-4 shadow-soft">
      <div className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</div>
      <div className={`mt-3 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${toneClass}`}>{value}</div>
    </div>
  );
}

function FilterChip({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
        active ? "bg-ink-900 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-lagoon-200 hover:text-lagoon-700"
      }`}
    >
      {label}
    </button>
  );
}

function ActiveTag({ label }: { label: string }) {
  return <span className="rounded-full bg-lagoon-50 px-3 py-1 text-xs font-semibold text-lagoon-700">{label}</span>;
}