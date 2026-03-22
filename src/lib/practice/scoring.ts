import {
  CaptureStatus,
  GestureTemplate,
  KeypointName,
  PracticeScores,
  SkeletonFrame,
  VectorPoint
} from "@/lib/types";

const TRAJECTORY_POINTS: KeypointName[] = ["leftWrist", "rightWrist"];
const HAND_SHAPE_POINTS: KeypointName[] = [
  "leftThumbTip",
  "leftIndexTip",
  "leftPinkyTip",
  "rightThumbTip",
  "rightIndexTip",
  "rightPinkyTip"
];
const ORIENTATION_POINTS: Array<[KeypointName, KeypointName]> = [
  ["leftElbow", "leftWrist"],
  ["rightElbow", "rightWrist"]
];

interface NormalizedFrame {
  timestamp: number;
  points: Partial<Record<KeypointName, VectorPoint>>;
}

type TemplateAnalysisCache = {
  normalizedFrames: NormalizedFrame[];
  wristSpeeds: number[];
};

const templateAnalysisCache = new Map<string, TemplateAnalysisCache>();

export function deriveCaptureStatus(options: {
  expectedHands: number;
  detectedHands: number;
  hasPose: boolean;
  brightness: number;
  performanceLag: boolean;
  demoMode?: boolean;
}): CaptureStatus[] {
  const statuses: CaptureStatus[] = [];

  if (options.demoMode) {
    statuses.push("demo");
  }

  if (!options.hasPose) {
    statuses.push("out-of-frame");
  }

  if (options.detectedHands < options.expectedHands) {
    statuses.push("single-hand");
  }

  if (options.brightness < 0.24) {
    statuses.push("low-light");
  }

  if (options.performanceLag) {
    statuses.push("performance");
  }

  if (statuses.length === 0) {
    statuses.push("ready");
  }

  return statuses;
}

export function scoreGestureAttempt(
  frames: SkeletonFrame[],
  template: GestureTemplate,
  statusFlags: CaptureStatus[] = ["ready"]
): PracticeScores {
  const templateAnalysis = getTemplateAnalysis(template);
  const normalizedTemplate = templateAnalysis.normalizedFrames;
  const normalizedFrames = frames.map(normalizeFrame).filter(Boolean) as NormalizedFrame[];

  if (normalizedTemplate.length === 0 || normalizedFrames.length < Math.max(4, normalizedTemplate.length / 4)) {
    return {
      overallScore: 18,
      handShapeScore: 22,
      trajectoryScore: 18,
      orientationScore: 16,
      timingScore: 20,
      passed: false,
      feedbackTags: ["请完整进入镜头范围", "保持双肩清晰可见后再开始"],
      statusFlags
    };
  }

  const sampledInput = resampleFrames(normalizedFrames, normalizedTemplate.length);
  const handShapeDistance = averageDistance(sampledInput, normalizedTemplate, HAND_SHAPE_POINTS);
  const trajectoryDistance = averageDistance(sampledInput, normalizedTemplate, TRAJECTORY_POINTS);
  const orientationDistance = averageOrientationDifference(sampledInput, normalizedTemplate);
  const timingDistance = averageTimingDifference(sampledInput, templateAnalysis.wristSpeeds);

  const handShapeScore = clampScore(100 - handShapeDistance * 72);
  const trajectoryScore = clampScore(100 - trajectoryDistance * 92);
  const orientationScore = clampScore(100 - orientationDistance * 62);
  const timingScore = clampScore(100 - timingDistance * 180);
  const overallScore = Math.round(
    handShapeScore * 0.32 +
      trajectoryScore * 0.3 +
      orientationScore * 0.2 +
      timingScore * 0.18
  );
  const passed =
    overallScore >= template.thresholds.pass &&
    handShapeScore >= template.thresholds.handShape &&
    trajectoryScore >= template.thresholds.trajectory &&
    orientationScore >= template.thresholds.orientation &&
    timingScore >= template.thresholds.timing;

  return {
    overallScore,
    handShapeScore,
    trajectoryScore,
    orientationScore,
    timingScore,
    passed,
    feedbackTags: buildFeedback(handShapeScore, trajectoryScore, orientationScore, timingScore, statusFlags),
    statusFlags
  };
}

export function simulateFrameFromTemplate(template: GestureTemplate, tick: number): SkeletonFrame {
  const baseFrame = template.frames[tick % template.frames.length];
  const phase = tick / template.frames.length;
  const jitter = Math.sin(phase * Math.PI * 2) * 0.02;

  const points = Object.fromEntries(
    Object.entries(baseFrame.points).map(([name, value]) => {
      if (!value) {
        return [name, undefined];
      }

      return [
        name,
        {
          ...value,
          x: value.x + jitter * 0.7,
          y: value.y - jitter * 0.4
        }
      ];
    })
  ) as Partial<Record<KeypointName, VectorPoint>>;

  return {
    timestamp: tick * (1000 / template.fps),
    points
  };
}

function getTemplateAnalysis(template: GestureTemplate): TemplateAnalysisCache {
  const cached = templateAnalysisCache.get(template.id);
  if (cached) {
    return cached;
  }

  const normalizedFrames = template.frames.map(normalizeFrame).filter(Boolean) as NormalizedFrame[];
  const analysis = {
    normalizedFrames,
    wristSpeeds: computeWristSpeeds(normalizedFrames)
  } satisfies TemplateAnalysisCache;

  templateAnalysisCache.set(template.id, analysis);
  return analysis;
}

function normalizeFrame(frame: SkeletonFrame): NormalizedFrame | null {
  const leftShoulder = frame.points.leftShoulder;
  const rightShoulder = frame.points.rightShoulder;
  if (!leftShoulder || !rightShoulder) {
    return null;
  }

  const origin = {
    x: (leftShoulder.x + rightShoulder.x) / 2,
    y: (leftShoulder.y + rightShoulder.y) / 2
  };
  const shoulderDistance = distance(leftShoulder, rightShoulder);
  if (!Number.isFinite(shoulderDistance) || shoulderDistance <= 0.0001) {
    return null;
  }

  const points = Object.fromEntries(
    Object.entries(frame.points).map(([name, value]) => {
      if (!value) {
        return [name, undefined];
      }

      return [
        name,
        {
          x: (value.x - origin.x) / shoulderDistance,
          y: (value.y - origin.y) / shoulderDistance,
          z: (value.z ?? 0) / shoulderDistance,
          visibility: value.visibility
        }
      ];
    })
  ) as Partial<Record<KeypointName, VectorPoint>>;

  return { timestamp: frame.timestamp, points };
}

function resampleFrames(frames: NormalizedFrame[], targetLength: number) {
  if (frames.length === targetLength) {
    return frames;
  }

  return Array.from({ length: targetLength }, (_, index) => {
    const sourceIndex = Math.round((index / Math.max(1, targetLength - 1)) * Math.max(0, frames.length - 1));
    return frames[sourceIndex];
  });
}

function averageDistance(
  inputFrames: NormalizedFrame[],
  templateFrames: NormalizedFrame[],
  points: KeypointName[]
): number {
  const samples = templateFrames.flatMap((templateFrame, index) => {
    const inputFrame = inputFrames[index];

    return points.flatMap((pointName) => {
      const templatePoint = templateFrame.points[pointName];
      const inputPoint = inputFrame?.points[pointName];
      if (!templatePoint || !inputPoint) {
        return [];
      }

      return [distance(templatePoint, inputPoint)];
    });
  });

  return average(samples);
}

function averageOrientationDifference(inputFrames: NormalizedFrame[], templateFrames: NormalizedFrame[]) {
  const samples = templateFrames.flatMap((templateFrame, index) => {
    const inputFrame = inputFrames[index];

    return ORIENTATION_POINTS.flatMap(([start, end]) => {
      const templateStart = templateFrame.points[start];
      const templateEnd = templateFrame.points[end];
      const inputStart = inputFrame?.points[start];
      const inputEnd = inputFrame?.points[end];
      if (!templateStart || !templateEnd || !inputStart || !inputEnd) {
        return [];
      }

      const templateAngle = Math.atan2(templateEnd.y - templateStart.y, templateEnd.x - templateStart.x);
      const inputAngle = Math.atan2(inputEnd.y - inputStart.y, inputEnd.x - inputStart.x);

      return [Math.abs(normalizeAngle(templateAngle - inputAngle))];
    });
  });

  return average(samples);
}

function averageTimingDifference(inputFrames: NormalizedFrame[], templateSpeeds: number[]) {
  const inputSpeed = computeWristSpeeds(inputFrames);
  const length = Math.min(inputSpeed.length, templateSpeeds.length);
  if (length === 0) {
    return 1;
  }

  const samples = Array.from({ length }, (_, index) => Math.abs(inputSpeed[index] - templateSpeeds[index]));
  return average(samples);
}

function computeWristSpeeds(frames: NormalizedFrame[]) {
  if (frames.length < 2) {
    return [];
  }

  return frames.slice(1).map((frame, index) => {
    const previous = frames[index];
    const left = pairDistance(previous.points.leftWrist, frame.points.leftWrist);
    const right = pairDistance(previous.points.rightWrist, frame.points.rightWrist);

    return (left + right) / 2;
  });
}

function buildFeedback(
  handShapeScore: number,
  trajectoryScore: number,
  orientationScore: number,
  timingScore: number,
  statusFlags: CaptureStatus[]
) {
  const feedback: string[] = [];

  if (statusFlags.includes("demo")) {
    feedback.push("当前处于演示识别模式，可在接入 MediaPipe 模型后切换到真实识别");
  }

  if (statusFlags.includes("low-light")) {
    feedback.push("环境偏暗，建议把光源放在正前方");
  }

  if (statusFlags.includes("single-hand")) {
    feedback.push("请让双手都进入镜头，方便比较手型与轨迹");
  }

  if (statusFlags.includes("performance")) {
    feedback.push("当前设备压力较高，系统已自动降低识别频率以保持流畅度");
  }

  if (trajectoryScore < 70) {
    feedback.push("手势轨迹偏差较大，建议跟随动画慢速再做一次");
  }

  if (handShapeScore < 70) {
    feedback.push("手型张合不够稳定，试着先定住指尖再开始移动");
  }

  if (orientationScore < 70) {
    feedback.push("手掌朝向需要更明确，注意腕部翻转方向");
  }

  if (timingScore < 70) {
    feedback.push("节奏略快或略慢，跟着节拍线完成动作会更准确");
  }

  if (feedback.length === 0) {
    feedback.push("动作整体稳定，可以进入下一课");
  }

  return feedback;
}

function pairDistance(a?: VectorPoint, b?: VectorPoint) {
  if (!a || !b) {
    return 0.8;
  }

  return distance(a, b);
}

function distance(a: VectorPoint, b: VectorPoint) {
  return Math.hypot(a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0));
}

function average(values: number[]) {
  if (values.length === 0) {
    return 1;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function normalizeAngle(angle: number) {
  const wrapped = ((angle + Math.PI) % (Math.PI * 2)) - Math.PI;
  return wrapped < -Math.PI ? wrapped + Math.PI * 2 : wrapped;
}

function clampScore(value: number) {
  return Math.round(Math.max(0, Math.min(100, value)));
}