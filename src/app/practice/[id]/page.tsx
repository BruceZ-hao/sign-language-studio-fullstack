import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  ScanSearch,
  Sparkles,
  Target,
  Trophy
} from "lucide-react";
import { PracticeTrainer } from "@/components/practice/practice-trainer";
import { GestureStage } from "@/components/scene/gesture-stage";
import { categoryLabels, difficultyLabels, expectedHandsLabel, lessonProgressState, targetHandLabels } from "@/lib/course-ui";
import { fetchLesson, fetchLessons, getCurrentViewerId } from "@/lib/server/repository";

export default async function PracticePage({ params }: { params: Promise<{ id: string }> }) {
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

  return (
    <div className="space-y-8">
      <section className="mesh-bg card-surface rounded-[2.4rem] p-8 lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-500">
              <Link href={`/lessons/${lesson.id}`} className="transition hover:text-lagoon-700">
                返回课程详情
              </Link>
              <span>/</span>
              <span className="text-lagoon-700">练习模式</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Badge tone="lagoon">{categoryLabels[lesson.category]}</Badge>
              <Badge tone="coral">{difficultyLabels[lesson.difficulty]}</Badge>
              <Badge tone="ink">{lesson.durationMinutes} 分钟</Badge>
              <Badge tone="ink">{targetHandLabels[lesson.recognitionTemplate.targetHand]}</Badge>
            </div>

            <h1 className="section-title mt-6 text-4xl font-semibold text-ink-900 md:text-5xl">{lesson.title} 练习模式</h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
              先跟随左侧示范确认动作轨迹，再打开摄像头开始实时评分。系统会给出手型、轨迹、朝向和节奏四个维度的反馈。
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              {previousLesson ? (
                <Link
                  href={`/practice/${previousLesson.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
                >
                  <ArrowLeft className="h-4 w-4" />
                  上一课
                </Link>
              ) : null}
              {nextLesson ? (
                <Link
                  href={`/practice/${nextLesson.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
                >
                  下一课：{nextLesson.title}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/progress"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  查看学习中心
                </Link>
              )}
            </div>
          </div>

          <div className="w-full max-w-md rounded-[2rem] bg-white/80 p-5 shadow-soft">
            <div className="flex items-center gap-3 text-coral-500">
              {progressState === "passed" ? <Trophy className="h-5 w-5" /> : <Target className="h-5 w-5" />}
              <h2 className="text-lg font-semibold text-ink-900">练习前概览</h2>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <PracticeMetric label="通过线" value={`${lesson.recognitionTemplate.thresholds.pass} 分`} />
              <PracticeMetric label="动作模式" value={expectedHandsLabel(lesson.recognitionTemplate.expectedHands)} />
              <PracticeMetric label="推荐节奏" value={lesson.recognitionTemplate.teachingRhythm} />
              <PracticeMetric
                label="当前状态"
                value={
                  progressState === "passed"
                    ? "已通过"
                    : progressState === "in-progress"
                      ? "练习中"
                      : "等待首次练习"
                }
              />
            </div>
            <div className="mt-4 rounded-[1.5rem] border border-dashed border-slate-200 bg-[#fffaf4] px-4 py-4 text-sm leading-6 text-slate-600">
              {progressState === "passed"
                ? `这一课你已经通过${currentLesson?.progress ? `，最佳成绩 ${Math.round(currentLesson.progress.bestScore)} 分` : ""}。可以再练一轮巩固，也可以直接进入下一课。`
                : progressState === "in-progress"
                  ? `你之前已经开始练这节课${currentLesson?.progress ? `，当前最佳成绩 ${Math.round(currentLesson.progress.bestScore)} 分` : ""}。建议先看一轮慢速示范，再进入本轮评分。`
                  : "第一次练这节课时，先把身体站位调好，再按“开始练习 -> 完成本轮”的节奏走完一次完整流程。"}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.92fr,1.08fr]">
        <GestureStage lesson={lesson} compact />
        <div className="grid gap-6">
          <div className="card-surface rounded-[2rem] p-6">
            <div className="flex items-center gap-3 text-coral-500">
              <CheckCircle2 className="h-5 w-5" />
              <h2 className="section-title text-2xl font-semibold text-ink-900">练习前提醒</h2>
            </div>
            <div className="mt-5 space-y-3 text-sm leading-6 text-slate-600">
              {lesson.recognitionHints.map((hint) => (
                <div key={hint} className="rounded-[1.3rem] bg-white/80 px-4 py-4 shadow-soft">
                  {hint}
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface rounded-[2rem] p-6">
            <div className="flex items-center gap-3 text-lagoon-700">
              <Sparkles className="h-5 w-5" />
              <h2 className="text-xl font-semibold text-ink-900">本轮目标</h2>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <ReadyTip icon={Camera} title="先校准站位" description="保证上半身完整入镜，再开始练习。" />
              <ReadyTip icon={Clock3} title="做完停半秒" description="动作结束时稍作停顿，更利于系统判定。" />
              <ReadyTip icon={ScanSearch} title="一轮做完整" description="从开始练习到完成提交，尽量保持连贯。" />
            </div>
          </div>
        </div>
      </section>

      <PracticeTrainer lesson={lesson} />
    </div>
  );
}

function PracticeMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.4rem] bg-white/80 px-4 py-4 shadow-soft">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-2 text-base font-semibold leading-7 text-ink-900">{value}</div>
    </div>
  );
}

function ReadyTip({
  icon: Icon,
  title,
  description
}: {
  icon: typeof Camera;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[1.5rem] bg-white/80 px-4 py-4 shadow-soft">
      <div className="flex items-center gap-2 text-sm font-semibold text-ink-900">
        <Icon className="h-4 w-4 text-coral-500" />
        {title}
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

function Badge({ children, tone }: { children: React.ReactNode; tone: "lagoon" | "coral" | "ink" }) {
  const toneClass = {
    lagoon: "bg-lagoon-50 text-lagoon-700",
    coral: "bg-coral-100 text-coral-500",
    ink: "bg-slate-100 text-slate-700"
  }[tone];

  return <span className={`rounded-full px-4 py-2 text-sm font-semibold ${toneClass}`}>{children}</span>;
}