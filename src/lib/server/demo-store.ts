import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { PracticeScores, ProgressSnapshot, RecentPracticeResult } from "@/lib/types";

type DemoStore = {
  progressByViewer: Record<string, ProgressSnapshot[]>;
  recentResultsByViewer: Record<string, RecentPracticeResult[]>;
};

const demoStorePath = path.join(process.cwd(), ".demo-store.json");

function emptyStore(): DemoStore {
  return {
    progressByViewer: {},
    recentResultsByViewer: {}
  };
}

async function readStore() {
  try {
    const raw = await readFile(demoStorePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<DemoStore>;

    return {
      progressByViewer: parsed.progressByViewer ?? {},
      recentResultsByViewer: parsed.recentResultsByViewer ?? {}
    } satisfies DemoStore;
  } catch {
    return emptyStore();
  }
}

async function writeStore(store: DemoStore) {
  await writeFile(demoStorePath, JSON.stringify(store, null, 2), "utf8");
}

export async function readDemoViewerState(viewerId: string) {
  const store = await readStore();

  return {
    progressEntries: store.progressByViewer[viewerId] ?? [],
    recentResults: store.recentResultsByViewer[viewerId] ?? []
  };
}

export async function saveDemoViewerResult(input: {
  viewerId: string;
  sessionId: string;
  lessonId: string;
  lessonTitle: string;
  trackId: string;
  scores: PracticeScores;
  completedAt: string;
}) {
  const store = await readStore();
  const progressMap = new Map((store.progressByViewer[input.viewerId] ?? []).map((entry) => [entry.lessonId, entry]));

  progressMap.set(input.lessonId, {
    lessonId: input.lessonId,
    trackId: input.trackId,
    completionRate: input.scores.passed ? 1 : 0.72,
    bestScore: Math.max(progressMap.get(input.lessonId)?.bestScore ?? 0, input.scores.overallScore),
    lastPracticedAt: input.completedAt,
    completedAt: input.scores.passed ? input.completedAt : null
  });

  store.progressByViewer[input.viewerId] = Array.from(progressMap.values());

  const nextRecentResults = [
    {
      sessionId: input.sessionId,
      lessonId: input.lessonId,
      lessonTitle: input.lessonTitle,
      overallScore: input.scores.overallScore,
      passed: input.scores.passed,
      completedAt: input.completedAt
    },
    ...(store.recentResultsByViewer[input.viewerId] ?? []).filter((entry) => entry.sessionId !== input.sessionId)
  ].slice(0, 20);

  store.recentResultsByViewer[input.viewerId] = nextRecentResults;
  await writeStore(store);

  return {
    progressEntries: store.progressByViewer[input.viewerId],
    recentResults: store.recentResultsByViewer[input.viewerId]
  };
}