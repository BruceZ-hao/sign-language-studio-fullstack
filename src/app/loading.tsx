export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="card-surface rounded-[2.4rem] p-8">
        <div className="h-4 w-28 animate-pulse rounded-full bg-slate-200" />
        <div className="mt-5 h-12 w-2/3 animate-pulse rounded-2xl bg-slate-200" />
        <div className="mt-4 h-24 w-full animate-pulse rounded-[1.8rem] bg-slate-100" />
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="card-surface rounded-[2rem] p-6">
            <div className="h-40 animate-pulse rounded-[1.6rem] bg-slate-100" />
            <div className="mt-5 h-6 w-32 animate-pulse rounded-full bg-slate-200" />
            <div className="mt-3 h-20 animate-pulse rounded-[1.3rem] bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
