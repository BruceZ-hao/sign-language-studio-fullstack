import { DifficultyLevel, HandTarget, KeypointName, LessonCategory, ProgressSnapshot } from "@/lib/types";

export const categoryLabels: Record<LessonCategory, string> = {
  GREETING: "问候",
  NUMBERS: "数字",
  DAILY: "日常",
  BASICS: "基础"
};

export const categoryDescriptions: Record<LessonCategory, string> = {
  GREETING: "先从高频礼貌表达开始，快速建立动作节奏和空间感。",
  NUMBERS: "通过稳定手型与清晰指位，打好计数表达基础。",
  DAILY: "把生活中最常见的交流动作拆成可反复练习的单元。",
  BASICS: "用基础代词和方向动作，补齐继续学习前的底层能力。"
};

export const difficultyLabels: Record<DifficultyLevel, string> = {
  BEGINNER: "初学",
  FOUNDATIONAL: "基础进阶",
  INTERMEDIATE: "综合"
};

export const difficultyDescriptions: Record<DifficultyLevel, string> = {
  BEGINNER: "适合第一次接触该类动作，重点建立手型和节奏。",
  FOUNDATIONAL: "开始加入空间移动和双手配合，需要更稳定的动作控制。",
  INTERMEDIATE: "动作层次更完整，适合在基础稳定后继续提升。"
};

export const targetHandLabels: Record<HandTarget, string> = {
  left: "左手动作",
  right: "右手动作",
  both: "双手协同"
};

export const keypointLabels: Partial<Record<KeypointName, string>> = {
  nose: "头部中线",
  leftShoulder: "左肩",
  rightShoulder: "右肩",
  leftElbow: "左肘",
  rightElbow: "右肘",
  leftWrist: "左腕",
  rightWrist: "右腕",
  leftThumbTip: "左拇指",
  rightThumbTip: "右拇指",
  leftIndexTip: "左食指",
  rightIndexTip: "右食指",
  leftPinkyTip: "左小指",
  rightPinkyTip: "右小指"
};

export function expectedHandsLabel(expectedHands: number) {
  return expectedHands >= 2 ? "双手动作" : "单手动作";
}

export function lessonProgressState(progress?: ProgressSnapshot | null) {
  if (!progress) {
    return "not-started" as const;
  }

  if (progress.completionRate >= 1) {
    return "passed" as const;
  }

  return "in-progress" as const;
}