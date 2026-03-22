import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Hand,
  Layers3,
  MoveRight,
  ScanSearch,
  Target,
  Trophy
} from "lucide-react";
import { LiveCameraPreview } from "@/components/practice/live-camera-preview";
import { GestureStage } from "@/components/scene/gesture-stage";
import {
  categoryLabels,
  difficultyDescriptions,
  difficultyLabels,
  expectedHandsLabel,
  keypointLabels,
  lessonProgressState,
  targetHandLabels
} from "@/lib/course-ui";
import { fetchLesson, fetchLessons, getCurrentViewerId } from "@/lib/server/repository";

export default async function LessonDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = await fetchLesson(id);

  if (!lesson) {
    notFound();
  }

  const viewerId = await getCurrentViewerId();
  const trackLessons = await fetchLessons(lesson.track.id, viewerId);
  const currentIndex = trackLessons.findIndex((item) => item.id === lesson.id);
  const currentLesson = currentIndex >= 0 ? trackLessons[currentIndex] : null;
  const previousLesson = currentIndex > 0 ? trackLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex >= 0 ? trackLessons[currentIndex + 1] : null;
  const progressState = lessonProgressState(currentLesson?.progress);
  const lastPracticedLabel = currentLesson?.progress?.lastPracticedAt
    ? new Date(currentLesson.progress.lastPracticedAt).toLocaleDateString("zh-CN")
    : null;
  const focusPoints = lesson.recognitionTemplate.focusPoints
    .map((point) => keypointLabels[point])
    .filter((value): value is string => Boolean(value));

  return (
    <div className="space-y-8">
      <section className="mesh-bg card-surface rounded-[2.4rem] p-8 lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-500">
              <Link href="/lessons" className="transition hover:text-lagoon-700">
                课程列表
              </Link>
              <span>/</span>
              <span className="text-lagoon-700">课程详情</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Tag tone="lagoon">{categoryLabels[lesson.category]}</Tag>
              <Tag tone="coral">{difficultyLabels[lesson.difficulty]}</Tag>
              <Tag tone="ink">{lesson.durationMinutes} 分钟</Tag>
              <Tag tone="ink">{targetHandLabels[lesson.recognitionTemplate.targetHand]}</Tag>
            </div>

            <h1 className="section-title mt-6 text-4xl font-semibold text-ink-900 md:text-5xl">{lesson.title}</h1>
            <p className="mt-3 text-lg text-slate-600">{lesson.subtitle}</p>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600">{lesson.summary}</p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`/practice/${lesson.id}`}
                className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-ink-900/90"
              >
                进入实时练习
                <ArrowRight className="h-4 w-4" />
              </Link>
              {nextLesson ? (
                <Link
                  href={`/lessons/${nextLesson.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
                >
                  预览下一课：{nextLesson.title}
                  <MoveRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/progress"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
                >
                  去学习中心
                  <MoveRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>

          <div className="w-full max-w-md rounded-[2rem] bg-white/80 p-5 shadow-soft">
            <div className="flex items-center gap-3 text-coral-500">
              {progressState === "passed" ? <Trophy className="h-5 w-5" /> : <Target className="h-5 w-5" />}
              <h2 className="text-lg font-semibold text-ink-900">本课状态</h2>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <MetricCard label="通过线" value={`${lesson.recognitionTemplate.thresholds.pass} 分`} />
              <MetricCard label="识别模式" value={expectedHandsLabel(lesson.recognitionTemplate.expectedHands)} />
              <MetricCard label="学习体系" value={lesson.track.name} />
              <MetricCard
                label="当前进度"
                value={
                  progressState === "passed"
                    ? "已通过"
                    : progressState === "in-progress"
                      ? "练习中"
                      : "未开始"
                }
              />
            </div>
            <div className="mt-4 rounded-[1.5rem] border border-dashed border-slate-200 bg-[#fffaf4] px-4 py-4 text-sm leading-6 text-slate-600">
              {progressState === "passed"
                ? `你已经通过这一课${currentLesson?.progress ? `，当前最佳成绩 ${Math.round(currentLesson.progress.bestScore)} 分` : ""}。${nextLesson ? `可以继续进入“${nextLesson.title}”。` : "可以去学习中心查看整体完成情况。"}`
                : progressState === "in-progress"
                  ? `你之前已经开始练这一课${currentLesson?.progress ? `，当前最佳成绩 ${Math.round(currentLesson.progress.bestScore)} 分` : ""}。建议先看一轮 3D 动画，再重新进入练习。`
                  : "这是本课的第一次学习。先看左侧示范，再用右侧预览确认站位，最后进入实时练习，会更容易通过。"}
              {lastPracticedLabel ? ` 最近练习：${lastPracticedLabel}。` : ""}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <GestureStage lesson={lesson} />
        <LiveCameraPreview />
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.92fr,1.08fr]">
        <div className="space-y-6">
          <div className="card-surface rounded-[2rem] p-6">
            <div className="flex items-center gap-3 text-coral-500">
              <Eye className="h-5 w-5" />
              <h2 className="text-xl font-semibold text-ink-900">本课观察重点</h2>
            </div>
            <div className="mt-5 space-y-4">
              {lesson.recognitionHints.map((hint) => (
                <div key={hint} className="rounded-[1.3rem] bg-white/80 px-4 py-4 text-sm leading-6 text-slate-600 shadow-soft">
                  {hint}
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface rounded-[2rem] p-6">
            <div className="flex items-center gap-3 text-lagoon-700">
              <Target className="h-5 w-5" />
              <h2 className="text-xl font-semibold text-ink-900">识别通过线</h2>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <MetricCard label="目标手型" value={targetHandLabels[lesson.recognitionTemplate.targetHand]} />
              <MetricCard label="动作模式" value={expectedHandsLabel(lesson.recognitionTemplate.expectedHands)} />
              <MetricCard label="评分阈值" value={`${lesson.recognitionTemplate.thresholds.pass} 分`} />
              <MetricCard label="教学节奏" value={lesson.recognitionTemplate.teachingRhythm} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {focusPoints.map((point) => (
                <span key={point} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-soft">
                  {point}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-surface rounded-[2rem] p-6">
            <div className="flex items-center gap-3 text-lagoon-700">
              <Hand className="h-5 w-5" />
              <h2 className="text-xl font-semibold text-ink-900">本课词汇与学习目标</h2>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              {lesson.vocabulary.map((item) => (
                <span key={item} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-soft">
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-5 rounded-[1.5rem] bg-white/80 px-4 py-4 text-sm leading-7 text-slate-600 shadow-soft">
              {difficultyDescriptions[lesson.difficulty]}
            </div>
          </div>

          <div className="card-surface rounded-[2rem] p-6">
            <div className="flex items-center gap-3 text-coral-500">
              <CheckCircle2 className="h-5 w-5" />
              <h2 className="text-xl font-semibold text-ink-900">推荐练习步骤</h2>
            </div>
            <div className="mt-5 space-y-3">
              {lesson.teachingTips.map((tip, index) => (
                <div key={tip} className="flex items-start gap-3 rounded-[1.3rem] bg-white/80 px-4 py-4 shadow-soft">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-900 text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-6 text-slate-600">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="card-surface rounded-[2rem] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 text-lagoon-700">
              <Layers3 className="h-5 w-5" />
              <h2 className="text-xl font-semibold text-ink-900">课程路径</h2>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              保持一课一练的节奏最容易建立肌肉记忆。通过当前课程后，顺着右侧的下一课继续推进，学习会更连贯。
            </p>
          </div>
          <Link
            href={`/practice/${lesson.id}`}
            className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-900/90"
          >
            <ScanSearch className="h-4 w-4" />
            直接进入练习
          </Link>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <PathCard
            label="上一课"
            lesson={previousLesson}
            tone="muted"
            fallback="当前已经是本路径的第一课。"
          />
          <PathCard label="当前课程" lesson={currentLesson ?? lesson} tone="current" />
          <PathCard
            label="下一课"
            lesson={nextLesson}
            tone="next"
            fallback="这一阶段已经来到最后一课。可以转到学习中心查看整体完成情况。"
          />
        </div>
      </section>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.4rem] bg-white/80 px-4 py-4 shadow-soft">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-2 text-base font-semibold leading-7 text-ink-900">{value}</div>
    </div>
  );
}

function Tag({ children, tone }: { children: React.ReactNode; tone: "lagoon" | "coral" | "ink" }) {
  const toneClass = {
    lagoon: "bg-lagoon-50 text-lagoon-700",
    coral: "bg-coral-100 text-coral-500",
    ink: "bg-slate-100 text-slate-700"
  }[tone];

  return <span className={`rounded-full px-4 py-2 text-sm font-semibold ${toneClass}`}>{children}</span>;
}

function PathCard({
  label,
  lesson,
  tone,
  fallback
}: {
  label: string;
  lesson?: { id: string; title: string; summary: string } | null;
  tone: "muted" | "current" | "next";
  fallback?: string;
}) {
  const toneClass = {
    muted: "border-slate-200 bg-white/75",
    current: "border-lagoon-200 bg-lagoon-50/70",
    next: "border-coral-200 bg-coral-100/55"
  }[tone];

  return (
    <div className={`rounded-[1.6rem] border px-5 py-5 shadow-soft ${toneClass}`}>
      <div className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">{label}</div>
      {lesson ? (
        <>
          <div className="mt-3 text-2xl font-semibold text-ink-900">{lesson.title}</div>
          <p className="mt-2 text-sm leading-6 text-slate-600">{lesson.summary}</p>
          <Link href={`/lessons/${lesson.id}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-lagoon-700">
            查看课程
            <ArrowRight className="h-4 w-4" />
          </Link>
        </>
      ) : (
        <p className="mt-3 text-sm leading-6 text-slate-600">{fallback}</p>
      )}
    </div>
  );
}