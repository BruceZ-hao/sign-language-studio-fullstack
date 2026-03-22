export type LessonCategory = "GREETING" | "NUMBERS" | "DAILY" | "BASICS";
export type DifficultyLevel = "BEGINNER" | "FOUNDATIONAL" | "INTERMEDIATE";
export type HandTarget = "left" | "right" | "both";
export type CaptureStatus =
  | "ready"
  | "camera-blocked"
  | "no-device"
  | "low-light"
  | "single-hand"
  | "out-of-frame"
  | "performance"
  | "demo";

export type KeypointName =
  | "nose"
  | "leftShoulder"
  | "rightShoulder"
  | "leftElbow"
  | "rightElbow"
  | "leftWrist"
  | "rightWrist"
  | "leftThumbTip"
  | "rightThumbTip"
  | "leftIndexTip"
  | "rightIndexTip"
  | "leftPinkyTip"
  | "rightPinkyTip";

export interface VectorPoint {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

export interface SkeletonFrame {
  timestamp: number;
  points: Partial<Record<KeypointName, VectorPoint>>;
}

export interface GestureThresholds {
  handShape: number;
  trajectory: number;
  orientation: number;
  timing: number;
  pass: number;
}

export interface GestureTemplate {
  id: string;
  fps: number;
  durationMs: number;
  targetHand: HandTarget;
  expectedHands: number;
  cueText: string;
  teachingRhythm: string;
  focusPoints: KeypointName[];
  thresholds: GestureThresholds;
  frames: SkeletonFrame[];
}

export interface TrackSummary {
  id: string;
  slug: string;
  name: string;
  locale: string;
  description: string;
  accentColor: string;
  lessonCount: number;
  estimatedMinutes: number;
  available: boolean;
}

export interface LessonSummary {
  id: string;
  slug: string;
  trackId: string;
  title: string;
  subtitle: string;
  summary: string;
  category: LessonCategory;
  difficulty: DifficultyLevel;
  durationMinutes: number;
  orderIndex: number;
  vocabulary: string[];
  teachingTips: string[];
  recognitionHints: string[];
  previewGradient: string;
  clipPath: string;
  recognitionTemplate: GestureTemplate;
}

export interface LessonActionSummary {
  id: string;
  title: string;
  summary: string;
}

export interface GestureClipSummary {
  id: string;
  lessonId: string;
  assetPath: string;
  previewPath?: string;
  template: GestureTemplate;
}

export interface PracticeScores {
  overallScore: number;
  handShapeScore: number;
  trajectoryScore: number;
  orientationScore: number;
  timingScore: number;
  passed: boolean;
  feedbackTags: string[];
  statusFlags: CaptureStatus[];
}

export interface PracticeSessionRecord {
  id: string;
  userId?: string | null;
  lessonId: string;
  trackId: string;
  startedAt: string;
  completedAt?: string | null;
  result?: PracticeScores;
}

export interface ProgressSnapshot {
  lessonId: string;
  trackId: string;
  completedAt?: string | null;
  completionRate: number;
  bestScore: number;
  lastPracticedAt: string;
}

export interface PracticeResultResponse {
  sessionId: string;
  completedAt: string;
  savedProgress: boolean;
  progress: ProgressSnapshot[];
  recommendedLesson?: LessonActionSummary;
}

export interface RecentPracticeResult {
  sessionId: string;
  lessonId: string;
  lessonTitle: string;
  overallScore: number;
  passed: boolean;
  completedAt: string;
}

export interface ProgressSummary {
  trackId: string;
  trackName: string;
  completionRate: number;
  completedLessons: number;
  totalLessons: number;
  streakDays: number;
  recommendedLesson?: LessonSummary;
  recentResults: RecentPracticeResult[];
}