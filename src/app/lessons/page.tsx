import { Bookmark, BrainCircuit, Layers3 } from "lucide-react";
import { LessonsBrowser } from "@/components/lessons/lessons-browser";
import { fetchLessons } from "@/lib/server/repository";

export default async function LessonsPage({
  searchParams
}: {
  searchParams: Promise<{ trackId?: string }>;
}) {
  const { trackId } = await searchParams;
  const lessons = await fetchLessons(trackId);

  return (
    <div className="space-y-8">
      <section className="card-surface rounded-[2.4rem] p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-lagoon-700">课程列表</p>
            <h1 className="section-title mt-2 text-4xl font-semibold text-ink-900">从基础课程里稳稳起步</h1>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
              课程被拆成简短、可循环练习的动作单元。你可以先看示范，再进入练习页做实时纠错，也可以按分类逐节推进。
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <HeaderStat icon={Layers3} label="总课数" value={`${lessons.length}`} />
            <HeaderStat icon={Bookmark} label="默认体系" value="中文手语" />
            <HeaderStat icon={BrainCircuit} label="练习模式" value="实时评分" />
          </div>
        </div>
      </section>

      <LessonsBrowser initialLessons={lessons} trackId={trackId} />
    </div>
  );
}

function HeaderStat({
  icon: Icon,
  label,
  value
}: {
  icon: typeof Layers3;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.4rem] bg-white/75 px-4 py-4 shadow-soft">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Icon className="h-4 w-4 text-lagoon-700" />
        {label}
      </div>
      <div className="mt-2 text-xl font-semibold text-ink-900">{value}</div>
    </div>
  );
}
