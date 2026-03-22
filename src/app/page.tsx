import Link from "next/link";
import { ArrowRight, Camera, Hand, Layers3, ShieldCheck, Sparkles, Stars } from "lucide-react";
import { LessonCard } from "@/components/lessons/lesson-card";
import { featuredLessons, tracks } from "@/lib/data/curriculum";

const promises = [
  "跟着 3D 手语角色，从慢速拆解看到完整动作。",
  "打开摄像头获得手型、轨迹、朝向和节奏四维评分。",
  "登录后自动保存进度，并持续推荐下一课。"
];

export default function HomePage() {
  const track = tracks[0];

  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1.15fr,0.85fr]">
        <div className="mesh-bg card-surface rounded-[2.4rem] p-8 lg:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-lagoon-700">
            <Stars className="h-4 w-4" />
            面向大众初学者的手语学习体验
          </span>
          <h1 className="section-title mt-6 max-w-3xl font-display text-5xl font-semibold leading-[1.05] text-ink-900 md:text-6xl">
            用更直观的动画和更及时的反馈，
            <span className="text-lagoon-700">真正把手语练起来。</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            从中文手语基础入门开始，先看 3D 示范，再用摄像头做实时练习。你会在每一课看到清晰的动作拆解、通过线和下一步建议。
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/lessons?trackId=${track.id}`}
              className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-ink-900/90"
            >
              开始学习
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/tracks"
              className="rounded-full border border-white/80 bg-white/75 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
            >
              查看学习体系
            </Link>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <StatCard label="课程数量" value="24 节" hint="问候、数字、日常、基础表达" />
            <StatCard label="练习方式" value="实时评分" hint="手型 / 轨迹 / 朝向 / 节奏" />
            <StatCard label="演示形式" value="3D 动画" hint="支持慢速、单步与镜像对照" />
          </div>
        </div>

        <div className="grid gap-5">
          <div className="card-surface rounded-[2.2rem] bg-gradient-to-br from-lagoon-100 via-white to-coral-100 p-7">
            <div className="flex items-center gap-3 text-lagoon-700">
              <Hand className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-[0.3em]">学习路径</span>
            </div>
            <div className="mt-6 space-y-4">
              {promises.map((item, index) => (
                <div key={item} className="flex items-start gap-3 rounded-[1.4rem] bg-white/80 px-4 py-4 shadow-soft">
                  <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-ink-900 text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-6 text-slate-700">{item}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <FeaturePill icon={Layers3} title="多体系可扩展" description="第一版先上中文手语，课程结构已预留多体系扩展位。" />
            <FeaturePill icon={Camera} title="浏览器侧识别" description="首版不上传原始视频，优先保证交互及时和轻量。" />
            <FeaturePill icon={ShieldCheck} title="状态提示完整" description="权限拒绝、光线不足、手部缺失都会在界面里即时提示。" />
            <FeaturePill icon={Sparkles} title="展示感更强" description="暖色教育风视觉，更适合演示、教学和项目作品展示。" />
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-lagoon-700">推荐起步</p>
            <h2 className="section-title mt-2 text-3xl font-semibold text-ink-900">先从这些入门课开始</h2>
          </div>
          <Link href="/lessons" className="text-sm font-semibold text-lagoon-700">
            浏览全部课程
          </Link>
        </div>
        <div className="grid gap-5 xl:grid-cols-3">
          {featuredLessons.map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-[1.6rem] border border-white/80 bg-white/75 px-4 py-4 shadow-soft">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-2 text-3xl font-semibold text-ink-900">{value}</div>
      <p className="mt-2 text-sm leading-6 text-slate-600">{hint}</p>
    </div>
  );
}

function FeaturePill({
  icon: Icon,
  title,
  description
}: {
  icon: typeof Hand;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[1.7rem] border border-white/80 bg-white/80 px-5 py-5 shadow-soft">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lagoon-50 text-lagoon-700">
          <Icon className="h-5 w-5" />
        </span>
        <div className="font-semibold text-ink-900">{title}</div>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}
