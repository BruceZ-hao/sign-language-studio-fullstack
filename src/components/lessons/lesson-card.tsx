import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock3, Sparkles } from "lucide-react";
import { categoryLabels, difficultyLabels } from "@/lib/course-ui";
import { LessonSummary, ProgressSnapshot } from "@/lib/types";

type LessonCardProps = {
  lesson: LessonSummary & { progress?: ProgressSnapshot | null };
};

export function LessonCard({ lesson }: LessonCardProps) {
  const completed = (lesson.progress?.completionRate ?? 0) >= 1;

  return (
    <article className="mesh-bg card-surface rounded-[2rem] p-6 transition hover:-translate-y-1 hover:shadow-glow">
      <div className={`rounded-[1.6rem] bg-gradient-to-br ${lesson.previewGradient} p-5`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-white/75 px-3 py-1 text-xs font-semibold text-slate-700">
              {categoryLabels[lesson.category]}
            </span>
            <h3 className="mt-4 font-display text-2xl font-semibold text-ink-900">{lesson.title}</h3>
            <p className="mt-2 max-w-xs text-sm leading-6 text-slate-700">{lesson.subtitle}</p>
          </div>
          <div className="rounded-2xl bg-white/75 px-3 py-2 text-right text-sm text-slate-700 shadow-soft">
            <div className="font-semibold">{difficultyLabels[lesson.difficulty]}</div>
            <div>{lesson.durationMinutes} 分钟</div>
          </div>
        </div>
      </div>

      <p className="mt-5 text-sm leading-7 text-slate-600">{lesson.summary}</p>

      <div className="mt-5 flex flex-wrap gap-2 text-xs text-slate-600">
        {lesson.vocabulary.map((item) => (
          <span key={item} className="rounded-full border border-slate-200 bg-white/80 px-3 py-1">
            {item}
          </span>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between rounded-[1.4rem] bg-white/75 px-4 py-3 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-lagoon-500" />
          按课练习
        </div>
        <div className="flex items-center gap-2">
          {completed ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-lagoon-50 px-3 py-1 font-medium text-lagoon-700">
              <CheckCircle2 className="h-4 w-4" />
              已通过
            </span>
          ) : lesson.progress ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-coral-100 px-3 py-1 font-medium text-coral-500">
              <Sparkles className="h-4 w-4" />
              {Math.round(lesson.progress.bestScore)} 分
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-5 flex gap-3">
        <Link
          href={`/lessons/${lesson.id}`}
          className="flex-1 rounded-full bg-ink-900 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-ink-900/90"
        >
          查看课程
        </Link>
        <Link
          href={`/practice/${lesson.id}`}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
        >
          去练习
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}