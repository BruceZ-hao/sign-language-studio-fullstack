import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl">
      <section className="card-surface rounded-[2.4rem] p-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-coral-100 text-coral-500">
          <SearchX className="h-8 w-8" />
        </div>
        <p className="mt-6 text-sm font-medium uppercase tracking-[0.3em] text-lagoon-700">未找到内容</p>
        <h1 className="section-title mt-3 text-4xl font-semibold text-ink-900">这个页面可能已经不存在了</h1>
        <p className="mt-4 text-base leading-8 text-slate-600">
          你可以返回课程列表继续学习，或者回到首页重新选择想练习的手语内容。
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/lessons" className="rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white">
            返回课程列表
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700">
            <ArrowLeft className="h-4 w-4" />
            回到首页
          </Link>
        </div>
      </section>
    </div>
  );
}
