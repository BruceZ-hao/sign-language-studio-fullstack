import Link from "next/link";
import { ArrowRight, BadgeCheck, Globe2, Layers3, Timer } from "lucide-react";
import { fetchTracks } from "@/lib/server/repository";

export default async function TracksPage() {
  const tracks = await fetchTracks();

  return (
    <div className="space-y-8">
      <section className="card-surface rounded-[2.4rem] p-8">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-lagoon-700">学习体系</p>
        <h1 className="section-title mt-2 text-4xl font-semibold text-ink-900">先选择你想学习的手语路径</h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
          第一版先完整提供中文手语基础体系，但网站的数据结构和导航已经为多体系扩展做好准备。后续可以继续接入 ASL 或通用手势课程。
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr,0.82fr]">
        <div className="space-y-5">
          {tracks.map((track) => (
            <article key={track.id} className="mesh-bg card-surface rounded-[2rem] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.3em] text-coral-500">当前开放</p>
                  <h2 className="section-title mt-2 text-3xl font-semibold text-ink-900">{track.name}</h2>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">{track.description}</p>
                </div>
                <span className="rounded-full bg-lagoon-50 px-4 py-2 text-sm font-semibold text-lagoon-700">{track.locale}</span>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <MetaCard icon={Layers3} label="课程总量" value={`${track.lessonCount} 节`} />
                <MetaCard icon={Timer} label="预计时长" value={`${track.estimatedMinutes} 分钟`} />
                <MetaCard icon={BadgeCheck} label="当前状态" value={track.available ? "可学习" : "筹备中"} />
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/lessons?trackId=${track.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white"
                >
                  进入课程列表
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/progress"
                  className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700"
                >
                  查看学习中心
                </Link>
              </div>
            </article>
          ))}
        </div>

        <aside className="card-surface rounded-[2rem] p-6">
          <div className="flex items-center gap-3 text-lagoon-700">
            <Globe2 className="h-5 w-5" />
            <span className="text-sm font-semibold uppercase tracking-[0.3em]">扩展位</span>
          </div>
          <h3 className="section-title mt-4 text-2xl font-semibold text-ink-900">后续可继续接入</h3>
          <div className="mt-5 space-y-4">
            {[
              ["ASL 美式手语", "适合面向英文用户或国际化内容。"],
              ["儿童友好手势课", "保留当前引擎，替换为更卡通和游戏化的课程设计。"],
              ["机构版专业课程", "在现有课程与练习基础上新增教师端、后台和考核规则。"]
            ].map(([title, description]) => (
              <div key={title} className="rounded-[1.5rem] bg-white/75 px-4 py-4 shadow-soft">
                <div className="font-semibold text-ink-900">{title}</div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
}

function MetaCard({
  icon: Icon,
  label,
  value
}: {
  icon: typeof Layers3;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.5rem] bg-white/75 px-4 py-4 shadow-soft">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Icon className="h-4 w-4 text-coral-500" />
        {label}
      </div>
      <div className="mt-3 text-2xl font-semibold text-ink-900">{value}</div>
    </div>
  );
}
