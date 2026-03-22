import { fetchProgressSummary } from "@/lib/server/repository";
import { ProgressDashboard } from "@/components/progress/progress-dashboard";

export default async function ProgressPage() {
  const progress = await fetchProgressSummary();

  return <ProgressDashboard initialProgress={progress} />;
}
