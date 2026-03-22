import { auth } from "@/auth";
import { getPrismaClient } from "@/lib/db";
import { getLessonById, getLessonsByTrack, gestureClips, lessons, tracks } from "@/lib/data/curriculum";
import { readDemoViewerState, saveDemoViewerResult } from "@/lib/server/demo-store";
import {
  LessonActionSummary,
  LessonSummary,
  PracticeScores,
  PracticeResultResponse,
  PracticeSessionRecord,
  ProgressSnapshot,
  ProgressSummary,
  RecentPracticeResult,
  TrackSummary
} from "@/lib/types";

const practiceSessions = new Map<string, PracticeSessionRecord>();

function computeStreak(progress: ProgressSnapshot[]) {
  const days = new Set(progress.map((entry) => entry.lastPracticedAt.slice(0, 10)));
  if (days.size === 0) {
    return 0;
  }

  const sorted = Array.from(days).sort().reverse();
  let streak = 0;
  const cursor = new Date(sorted[0]);

  for (const day of sorted) {
    if (day === cursor.toISOString().slice(0, 10)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

function resolveTrack(trackId?: string) {
  if (!trackId) {
    return undefined;
  }

  return tracks.find((track) => track.id === trackId || track.slug === trackId);
}

function summarizeLessonAction(lesson?: LessonSummary): LessonActionSummary | undefined {
  if (!lesson) {
    return undefined;
  }

  return {
    id: lesson.id,
    title: lesson.title,
    summary: lesson.summary
  };
}

function buildProgressSummary(options: {
  track: TrackSummary;
  trackLessons: LessonSummary[];
  progressEntries: ProgressSnapshot[];
  recentResults: RecentPracticeResult[];
}): ProgressSummary {
  const progressMap = new Map(options.progressEntries.map((entry) => [entry.lessonId, entry]));
  const completedLessons = options.progressEntries.filter((entry) => entry.completionRate >= 1).length;
  const recommendedLesson = options.trackLessons.find(
    (lesson) => !progressMap.has(lesson.id) || (progressMap.get(lesson.id)?.completionRate ?? 0) < 1
  );

  return {
    trackId: options.track.id,
    trackName: options.track.name,
    completionRate: Math.round((completedLessons / options.trackLessons.length) * 100),
    completedLessons,
    totalLessons: options.trackLessons.length,
    streakDays: computeStreak(options.progressEntries),
    recommendedLesson,
    recentResults: options.recentResults.slice(0, 5)
  };
}

function buildGuestProgressSummary(): ProgressSummary {
  const track = tracks[0];
  const trackLessons = lessons.filter((lesson) => lesson.trackId === track.id);
  const previewCompletedIds = new Set(["lesson-01", "lesson-02", "lesson-03", "lesson-04"]);
  const recentResults: RecentPracticeResult[] = [
    {
      sessionId: "preview-01",
      lessonId: "lesson-04",
      lessonTitle: "对不起",
      overallScore: 88,
      passed: true,
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString()
    },
    {
      sessionId: "preview-02",
      lessonId: "lesson-03",
      lessonTitle: "再见",
      overallScore: 84,
      passed: true,
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString()
    },
    {
      sessionId: "preview-03",
      lessonId: "lesson-02",
      lessonTitle: "谢谢",
      overallScore: 79,
      passed: true,
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString()
    }
  ];

  const previewProgress = trackLessons
    .filter((lesson) => previewCompletedIds.has(lesson.id))
    .map((lesson, index) => ({
      lessonId: lesson.id,
      trackId: lesson.trackId,
      completionRate: 1,
      bestScore: 82 + index * 4,
      lastPracticedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * index).toISOString(),
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * index).toISOString()
    } satisfies ProgressSnapshot));

  return buildProgressSummary({
    track,
    trackLessons,
    progressEntries: previewProgress,
    recentResults
  });
}

function mapProgressRecord(record: {
  lessonId: string;
  trackId: string;
  completionRate: number;
  bestScore: number;
  lastPracticedAt: Date;
  completedAt: Date | null;
}): ProgressSnapshot {
  return {
    lessonId: record.lessonId,
    trackId: record.trackId,
    completionRate: record.completionRate,
    bestScore: record.bestScore,
    lastPracticedAt: record.lastPracticedAt.toISOString(),
    completedAt: record.completedAt?.toISOString() ?? null
  };
}

export async function getCurrentViewerId() {
  const session = await auth();
  return session?.user?.id ?? session?.user?.email ?? null;
}

export async function fetchTracks(): Promise<TrackSummary[]> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return tracks;
  }

  try {
    const persisted = await prisma.track.findMany({ include: { lessons: true } });
    if (persisted.length === 0) {
      return tracks;
    }

    return persisted.map((item) => ({
      id: item.id,
      slug: item.slug,
      name: item.name,
      locale: item.locale,
      description: item.description,
      accentColor: item.accentColor,
      lessonCount: item.lessons.length,
      estimatedMinutes: item.lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0),
      available: true
    }));
  } catch {
    return tracks;
  }
}

export async function fetchLessons(trackId?: string, viewerId?: string | null) {
  const baseLessons = getLessonsByTrack(trackId);
  if (!viewerId) {
    return baseLessons.map((lesson) => ({
      ...lesson,
      progress: null
    }));
  }

  const prisma = getPrismaClient();
  const resolvedTrack = resolveTrack(trackId);

  if (prisma) {
    try {
      const persistedProgress = await prisma.userProgress.findMany({
        where: {
          userId: viewerId,
          ...(resolvedTrack ? { trackId: resolvedTrack.id } : {})
        }
      });
      const progressMap = new Map(persistedProgress.map((entry) => [entry.lessonId, mapProgressRecord(entry)]));

      return baseLessons.map((lesson) => ({
        ...lesson,
        progress: progressMap.get(lesson.id) ?? null
      }));
    } catch {
      // Fall through to demo-store mode below.
    }
  }

  const demoState = await readDemoViewerState(viewerId);
  const progressMap = new Map(demoState.progressEntries.map((entry) => [entry.lessonId, entry]));

  return baseLessons.map((lesson) => ({
    ...lesson,
    progress: progressMap.get(lesson.id) ?? null
  }));
}

export async function fetchLesson(id: string): Promise<(LessonSummary & { track: TrackSummary }) | null> {
  const lesson = getLessonById(id);
  if (!lesson) {
    return null;
  }

  const track = tracks.find((item) => item.id === lesson.trackId);
  if (!track) {
    return null;
  }

  return { ...lesson, track };
}

export async function fetchGestureClip(lessonId: string) {
  return gestureClips.find((clip) => clip.lessonId === lessonId) ?? null;
}

export async function fetchProgressSummary(viewerId?: string | null): Promise<ProgressSummary> {
  const track = tracks[0];
  const trackLessons = lessons.filter((lesson) => lesson.trackId === track.id);

  if (!viewerId) {
    return buildGuestProgressSummary();
  }

  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const [persistedProgress, recentResults] = await Promise.all([
        prisma.userProgress.findMany({
          where: { userId: viewerId, trackId: track.id },
          orderBy: { lastPracticedAt: "desc" }
        }),
        prisma.practiceResult.findMany({
          where: {
            practiceSession: {
              is: {
                userId: viewerId,
                lesson: {
                  is: { trackId: track.id }
                }
              }
            }
          },
          orderBy: { updatedAt: "desc" },
          take: 5,
          include: {
            practiceSession: {
              include: { lesson: true }
            }
          }
        })
      ]);

      if (persistedProgress.length > 0 || recentResults.length > 0) {
        return buildProgressSummary({
          track,
          trackLessons,
          progressEntries: persistedProgress.map((entry) => mapProgressRecord(entry)),
          recentResults: recentResults.map((result) => ({
            sessionId: result.practiceSessionId,
            lessonId: result.practiceSession.lessonId,
            lessonTitle: result.practiceSession.lesson.title,
            overallScore: result.overallScore,
            passed: result.passed,
            completedAt: result.practiceSession.completedAt?.toISOString() ?? result.updatedAt.toISOString()
          }))
        });
      }
    } catch {
      // Fall through to demo-store mode below.
    }
  }

  const demoState = await readDemoViewerState(viewerId);

  return buildProgressSummary({
    track,
    trackLessons,
    progressEntries: demoState.progressEntries,
    recentResults: demoState.recentResults
  });
}

export async function createPracticeSession(input: {
  lessonId: string;
  trackId: string;
  deviceLabel?: string;
  viewerId?: string | null;
}) {
  const currentViewerId = input.viewerId ?? (await getCurrentViewerId());
  const prisma = getPrismaClient();

  if (currentViewerId && prisma) {
    try {
      const session = await prisma.practiceSession.create({
        data: {
          lessonId: input.lessonId,
          userId: currentViewerId,
          deviceLabel: input.deviceLabel
        }
      });

      return {
        id: session.id,
        userId: session.userId,
        lessonId: session.lessonId,
        trackId: input.trackId,
        startedAt: session.startedAt.toISOString(),
        completedAt: session.completedAt?.toISOString() ?? null
      } satisfies PracticeSessionRecord;
    } catch {
      // Fall through to demo mode below.
    }
  }

  const session: PracticeSessionRecord = {
    id: `practice-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    userId: currentViewerId,
    lessonId: input.lessonId,
    trackId: input.trackId,
    startedAt: new Date().toISOString()
  };

  if (currentViewerId) {
    practiceSessions.set(session.id, session);
  }

  return session;
}

export async function savePracticeResult(input: {
  sessionId: string;
  lessonId: string;
  trackId: string;
  scores: PracticeScores;
  viewerId?: string | null;
}): Promise<PracticeResultResponse> {
  const currentViewerId = input.viewerId ?? (await getCurrentViewerId());
  const lesson = getLessonById(input.lessonId);
  const completedAt = new Date().toISOString();
  const prisma = getPrismaClient();

  if (!lesson) {
    throw new Error("Lesson not found");
  }

  if (!currentViewerId) {
    return {
      sessionId: input.sessionId,
      completedAt,
      savedProgress: false,
      progress: []
    };
  }

  if (prisma) {
    try {
      await prisma.practiceResult.upsert({
        where: { practiceSessionId: input.sessionId },
        update: {
          overallScore: input.scores.overallScore,
          handShapeScore: input.scores.handShapeScore,
          trajectoryScore: input.scores.trajectoryScore,
          orientationScore: input.scores.orientationScore,
          timingScore: input.scores.timingScore,
          passed: input.scores.passed,
          feedbackTags: input.scores.feedbackTags,
          rawMetrics: { statusFlags: input.scores.statusFlags }
        },
        create: {
          practiceSessionId: input.sessionId,
          overallScore: input.scores.overallScore,
          handShapeScore: input.scores.handShapeScore,
          trajectoryScore: input.scores.trajectoryScore,
          orientationScore: input.scores.orientationScore,
          timingScore: input.scores.timingScore,
          passed: input.scores.passed,
          feedbackTags: input.scores.feedbackTags,
          rawMetrics: { statusFlags: input.scores.statusFlags }
        }
      });

      await prisma.practiceSession.update({
        where: { id: input.sessionId },
        data: { completedAt: new Date(completedAt) }
      });

      await prisma.userProgress.upsert({
        where: {
          userId_lessonId: {
            userId: currentViewerId,
            lessonId: input.lessonId
          }
        },
        update: {
          completionRate: input.scores.passed ? 1 : 0.72,
          bestScore: input.scores.overallScore,
          lastPracticedAt: new Date(completedAt),
          completedAt: input.scores.passed ? new Date(completedAt) : null
        },
        create: {
          userId: currentViewerId,
          trackId: input.trackId,
          lessonId: input.lessonId,
          completionRate: input.scores.passed ? 1 : 0.72,
          bestScore: input.scores.overallScore,
          lastPracticedAt: new Date(completedAt),
          completedAt: input.scores.passed ? new Date(completedAt) : null
        }
      });

      const summary = await fetchProgressSummary(currentViewerId);

      return {
        sessionId: input.sessionId,
        completedAt,
        savedProgress: true,
        progress: [],
        recommendedLesson: summarizeLessonAction(summary.recommendedLesson)
      };
    } catch {
      // Fall through to demo-store mode below.
    }
  }

  practiceSessions.set(input.sessionId, {
    ...(practiceSessions.get(input.sessionId) ?? {
      id: input.sessionId,
      userId: currentViewerId,
      lessonId: input.lessonId,
      trackId: input.trackId,
      startedAt: completedAt
    }),
    completedAt,
    result: input.scores
  });

  const demoState = await saveDemoViewerResult({
    viewerId: currentViewerId,
    sessionId: input.sessionId,
    lessonId: input.lessonId,
    lessonTitle: lesson.title,
    trackId: input.trackId,
    scores: input.scores,
    completedAt
  });
  const track = resolveTrack(input.trackId) ?? tracks[0];
  const summary = buildProgressSummary({
    track,
    trackLessons: getLessonsByTrack(track.id),
    progressEntries: demoState.progressEntries,
    recentResults: demoState.recentResults
  });

  return {
    sessionId: input.sessionId,
    completedAt,
    savedProgress: true,
    progress: demoState.progressEntries,
    recommendedLesson: summarizeLessonAction(summary.recommendedLesson)
  };
}