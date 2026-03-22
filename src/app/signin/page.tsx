import Link from "next/link";
import { ArrowRight, LogOut, Mail, ShieldCheck } from "lucide-react";
import { auth, authProviderId, isEmailProviderConfigured, signIn, signOut } from "@/auth";

export default async function SignInPage() {
  const session = await auth().catch(() => null);

  async function handleSignIn(formData: FormData) {
    "use server";

    const email = formData.get("email")?.toString().trim();
    if (!email) {
      return;
    }

    await signIn(authProviderId, {
      email,
      redirectTo: "/progress"
    });
  }

  async function handleSignOut() {
    "use server";

    await signOut({ redirectTo: "/" });
  }

  if (session?.user) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="card-surface rounded-[2.4rem] p-8 md:p-10">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-lagoon-700">当前已登录</p>
          <h1 className="section-title mt-2 text-4xl font-semibold text-ink-900">进度保存已经开启</h1>
          <p className="mt-4 text-base leading-8 text-slate-600">
            你当前使用 <span className="font-semibold text-ink-900">{session.user.email ?? session.user.name ?? "当前账号"}</span>
            登录。接下来练习记录、通过情况和推荐下一课都会自动进入学习中心。
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <Link
              href="/progress"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-ink-900 px-6 py-4 text-sm font-semibold text-white transition hover:bg-ink-900/90"
            >
              前往学习中心
              <ArrowRight className="h-4 w-4" />
            </Link>
            <form action={handleSignOut}>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-4 text-sm font-semibold text-slate-700 transition hover:border-coral-200 hover:text-coral-500"
              >
                <LogOut className="h-4 w-4" />
                退出当前账号
              </button>
            </form>
          </div>
        </section>

        <div className="rounded-[1.8rem] bg-white/75 px-6 py-5 text-sm leading-7 text-slate-600 shadow-soft">
          登录不会影响游客浏览能力，只是让你的练习结果可以跨刷新、跨设备持续保存。你现在可以直接去课程页继续练习。
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <section className="card-surface rounded-[2.4rem] p-8 md:p-10">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-lagoon-700">登录保存进度</p>
        <h1 className="section-title mt-2 text-4xl font-semibold text-ink-900">把练习记录保存下来</h1>
        <p className="mt-4 text-base leading-8 text-slate-600">
          {isEmailProviderConfigured
            ? "填写邮箱后，系统会发送 Magic Link 登录链接。"
            : "当前未配置 SMTP，页面会自动切换到演示登录模式，方便你直接体验完整进度保存流程。"}
        </p>

        <form action={handleSignIn} className="mt-8 rounded-[2rem] bg-white/80 p-6 shadow-soft">
          <label htmlFor="email" className="text-sm font-semibold text-ink-900">
            邮箱地址
          </label>
          <div className="mt-3 flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="learner@example.com"
                className="w-full rounded-full border border-slate-200 bg-white px-12 py-4 text-sm text-ink-900 outline-none transition focus:border-lagoon-400"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-ink-900 px-6 py-4 text-sm font-semibold text-white transition hover:bg-ink-900/90"
            >
              {isEmailProviderConfigured ? "发送登录链接" : "演示登录"}
            </button>
          </div>
        </form>

        <div className="mt-6 flex items-start gap-3 rounded-[1.6rem] bg-lagoon-50 px-5 py-4 text-sm leading-6 text-lagoon-700">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
          <p>游客可以完整浏览课程和练习界面，登录主要用于跨设备同步进度、保存成绩和生成学习推荐。</p>
        </div>
      </section>
    </div>
  );
}