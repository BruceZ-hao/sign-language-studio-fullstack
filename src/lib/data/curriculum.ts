import {
  DifficultyLevel,
  GestureClipSummary,
  GestureTemplate,
  HandTarget,
  KeypointName,
  LessonCategory,
  LessonSummary,
  SkeletonFrame,
  TrackSummary,
  VectorPoint
} from "@/lib/types";

const foundationTrack: TrackSummary = {
  id: "track-csl-foundation",
  slug: "csl-foundation",
  name: "中文手语基础入门",
  locale: "zh-CN",
  description: "围绕问候、数字、日常表达和基础代词，带你从零熟悉手语学习节奏。",
  accentColor: "#1d8f82",
  lessonCount: 24,
  estimatedMinutes: 212,
  available: true
};

type MotionPreset = "wave" | "tap" | "arc" | "circle" | "point" | "lift" | "cross" | "pulse";

type LessonBlueprint = {
  title: string;
  subtitle: string;
  summary: string;
  category: LessonCategory;
  difficulty: DifficultyLevel;
  vocabulary: string[];
  preset: MotionPreset;
  targetHand: HandTarget;
  previewGradient: string;
};

const lessonBlueprints: LessonBlueprint[] = [
  {
    title: "你好",
    subtitle: "友好挥手开场",
    summary: "从右手挥手节奏入门，练习肩部稳定与手臂放松。",
    category: "GREETING",
    difficulty: "BEGINNER",
    vocabulary: ["你好", "问候", "打招呼"],
    preset: "wave",
    targetHand: "right",
    previewGradient: "from-lagoon-100 via-white to-coral-100"
  },
  {
    title: "谢谢",
    subtitle: "从下巴前送出感谢",
    summary: "学习从口部前方推出的动作，注意手掌方向和结束点。",
    category: "GREETING",
    difficulty: "BEGINNER",
    vocabulary: ["谢谢", "礼貌表达", "感谢"],
    preset: "arc",
    targetHand: "right",
    previewGradient: "from-coral-100 via-white to-sand-50"
  },
  {
    title: "再见",
    subtitle: "更明确的离开手势",
    summary: "结合挥手和外展轨迹，让告别动作更自然清晰。",
    category: "GREETING",
    difficulty: "BEGINNER",
    vocabulary: ["再见", "离开", "结束"],
    preset: "wave",
    targetHand: "right",
    previewGradient: "from-lagoon-50 via-white to-lagoon-200"
  },
  {
    title: "对不起",
    subtitle: "胸前轻触表达歉意",
    summary: "保持左手稳定，练习右手在胸前的短程圆弧动作。",
    category: "GREETING",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["对不起", "歉意", "礼貌"],
    preset: "circle",
    targetHand: "right",
    previewGradient: "from-sand-50 via-white to-coral-100"
  },
  {
    title: "请",
    subtitle: "礼貌邀请动作",
    summary: "练习手掌向上的引导动作，建立邀请类手语的空间感。",
    category: "GREETING",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["请", "邀请", "礼貌"],
    preset: "lift",
    targetHand: "right",
    previewGradient: "from-white via-lagoon-50 to-coral-100"
  },
  {
    title: "认识你很高兴",
    subtitle: "双手配合的完整表达",
    summary: "第一次加入双手协同动作，关注身体中线和节奏衔接。",
    category: "GREETING",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["认识", "高兴", "见面"],
    preset: "cross",
    targetHand: "both",
    previewGradient: "from-lagoon-100 via-sand-50 to-coral-100"
  },
  {
    title: "数字一",
    subtitle: "单指竖起的标准手型",
    summary: "聚焦手型稳定度，让食指、拇指和手腕关系更清楚。",
    category: "NUMBERS",
    difficulty: "BEGINNER",
    vocabulary: ["数字", "一", "计数"],
    preset: "point",
    targetHand: "right",
    previewGradient: "from-sand-50 via-white to-lagoon-100"
  },
  {
    title: "数字二",
    subtitle: "双指展开控制",
    summary: "在轻微上提动作里保持两指稳定，不让掌面偏斜。",
    category: "NUMBERS",
    difficulty: "BEGINNER",
    vocabulary: ["数字", "二", "计数"],
    preset: "lift",
    targetHand: "right",
    previewGradient: "from-lagoon-50 via-white to-sand-50"
  },
  {
    title: "数字三",
    subtitle: "三指张合节奏",
    summary: "练习指尖展开幅度，在镜头里形成更清晰的可辨识度。",
    category: "NUMBERS",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["数字", "三", "计数"],
    preset: "pulse",
    targetHand: "right",
    previewGradient: "from-coral-100 via-white to-lagoon-100"
  },
  {
    title: "数字五",
    subtitle: "完整张掌",
    summary: "强化手掌打开姿态，适合作为标准识别时的手型基线。",
    category: "NUMBERS",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["数字", "五", "计数"],
    preset: "pulse",
    targetHand: "right",
    previewGradient: "from-white via-sand-50 to-lagoon-50"
  },
  {
    title: "数字六",
    subtitle: "曲线送出的数字动作",
    summary: "尝试更有方向感的送出动作，学习数字类表达的节奏变化。",
    category: "NUMBERS",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["数字", "六", "计数"],
    preset: "arc",
    targetHand: "right",
    previewGradient: "from-coral-100 via-white to-sand-50"
  },
  {
    title: "数字十",
    subtitle: "更明确的终点停顿",
    summary: "加入停顿控制，让结束动作利落，方便系统稳定判断。",
    category: "NUMBERS",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["数字", "十", "计数"],
    preset: "tap",
    targetHand: "right",
    previewGradient: "from-lagoon-50 via-white to-coral-100"
  },
  {
    title: "吃饭",
    subtitle: "口前送入动作",
    summary: "借由短小重复轨迹练习日常词汇，注意动作起点不要过低。",
    category: "DAILY",
    difficulty: "BEGINNER",
    vocabulary: ["吃饭", "用餐", "日常"],
    preset: "tap",
    targetHand: "right",
    previewGradient: "from-sand-50 via-white to-lagoon-100"
  },
  {
    title: "喝水",
    subtitle: "提杯式口前动作",
    summary: "通过上提与停顿控制，模拟喝水的自然节奏。",
    category: "DAILY",
    difficulty: "BEGINNER",
    vocabulary: ["喝水", "饮水", "日常"],
    preset: "lift",
    targetHand: "right",
    previewGradient: "from-lagoon-100 via-white to-white"
  },
  {
    title: "回家",
    subtitle: "向身体中心收回",
    summary: "练习右手回收到胸前的轨迹，建立“归向自己”的空间记忆。",
    category: "DAILY",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["回家", "家", "归来"],
    preset: "arc",
    targetHand: "right",
    previewGradient: "from-coral-100 via-white to-lagoon-50"
  },
  {
    title: "上学",
    subtitle: "抬手出发的动作",
    summary: "通过向上前方的移动，形成更明确的出发方向感。",
    category: "DAILY",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["上学", "学校", "学习"],
    preset: "lift",
    targetHand: "right",
    previewGradient: "from-lagoon-50 via-white to-coral-100"
  },
  {
    title: "工作",
    subtitle: "双手节奏协同",
    summary: "加入双手交替的小范围动作，训练节奏一致性。",
    category: "DAILY",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["工作", "职业", "日常"],
    preset: "cross",
    targetHand: "both",
    previewGradient: "from-white via-lagoon-100 to-sand-50"
  },
  {
    title: "朋友",
    subtitle: "连接关系的双手动作",
    summary: "双手互相靠近并停顿，适合练习镜头中间区域控制。",
    category: "DAILY",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["朋友", "关系", "社交"],
    preset: "cross",
    targetHand: "both",
    previewGradient: "from-sand-50 via-white to-coral-100"
  },
  {
    title: "我",
    subtitle: "指向自身",
    summary: "用最短轨迹建立指向动作的稳定性，是后续代词课程的基础。",
    category: "BASICS",
    difficulty: "BEGINNER",
    vocabulary: ["我", "自己", "代词"],
    preset: "point",
    targetHand: "right",
    previewGradient: "from-lagoon-50 via-white to-sand-50"
  },
  {
    title: "你",
    subtitle: "向前指出",
    summary: "保持手臂稳定，把动作清楚送向镜头前方。",
    category: "BASICS",
    difficulty: "BEGINNER",
    vocabulary: ["你", "对方", "代词"],
    preset: "point",
    targetHand: "right",
    previewGradient: "from-coral-100 via-white to-white"
  },
  {
    title: "他 / 她",
    subtitle: "侧向指示对象",
    summary: "尝试更偏侧向的轨迹，理解视线外对象的指向方式。",
    category: "BASICS",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["他", "她", "第三人称"],
    preset: "arc",
    targetHand: "right",
    previewGradient: "from-white via-sand-50 to-coral-100"
  },
  {
    title: "是",
    subtitle: "短促确认动作",
    summary: "动作幅度较小，重点在于结束点清晰和节奏干净。",
    category: "BASICS",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["是", "确认", "基础表达"],
    preset: "tap",
    targetHand: "right",
    previewGradient: "from-lagoon-100 via-white to-sand-50"
  },
  {
    title: "不会",
    subtitle: "否定语义练习",
    summary: "在跨越身体中线时保持肩膀稳定，避免整体歪斜。",
    category: "BASICS",
    difficulty: "FOUNDATIONAL",
    vocabulary: ["不会", "否定", "表达"],
    preset: "cross",
    targetHand: "both",
    previewGradient: "from-coral-100 via-white to-lagoon-100"
  },
  {
    title: "帮助",
    subtitle: "托举与送出的组合动作",
    summary: "用双手组合动作练习空间层次，是入门阶段的综合挑战。",
    category: "BASICS",
    difficulty: "INTERMEDIATE",
    vocabulary: ["帮助", "支持", "求助"],
    preset: "lift",
    targetHand: "both",
    previewGradient: "from-sand-50 via-white to-lagoon-100"
  }
];

const presetParameters: Record<
  MotionPreset,
  { amplitudeX: number; amplitudeY: number; waveCount: number; openness: number; rotation: number }
> = {
  wave: { amplitudeX: 0.16, amplitudeY: 0.08, waveCount: 1.8, openness: 0.78, rotation: 0.12 },
  tap: { amplitudeX: 0.03, amplitudeY: 0.16, waveCount: 2.2, openness: 0.56, rotation: 0.04 },
  arc: { amplitudeX: 0.24, amplitudeY: 0.18, waveCount: 1, openness: 0.68, rotation: 0.2 },
  circle: { amplitudeX: 0.12, amplitudeY: 0.12, waveCount: 1.2, openness: 0.64, rotation: 0.28 },
  point: { amplitudeX: 0.2, amplitudeY: 0.05, waveCount: 1, openness: 0.36, rotation: 0.08 },
  lift: { amplitudeX: 0.08, amplitudeY: 0.24, waveCount: 1.4, openness: 0.62, rotation: 0.16 },
  cross: { amplitudeX: 0.2, amplitudeY: 0.11, waveCount: 1.6, openness: 0.7, rotation: 0.18 },
  pulse: { amplitudeX: 0.02, amplitudeY: 0.04, waveCount: 3, openness: 0.9, rotation: 0.06 }
};

const trackedFocusPoints: KeypointName[] = [
  "leftShoulder",
  "rightShoulder",
  "leftElbow",
  "rightElbow",
  "leftWrist",
  "rightWrist",
  "leftThumbTip",
  "rightThumbTip",
  "leftIndexTip",
  "rightIndexTip"
];

export const tracks = [foundationTrack];

export const lessons: LessonSummary[] = lessonBlueprints.map((blueprint, index) => {
  const order = index + 1;
  const lessonId = `lesson-${String(order).padStart(2, "0")}`;
  const recognitionTemplate = createGestureTemplate({
    id: `${lessonId}-template`,
    preset: blueprint.preset,
    targetHand: blueprint.targetHand,
    cueText: `${blueprint.title} - ${blueprint.subtitle}`,
    seed: order
  });

  return {
    id: lessonId,
    slug: `csl-${order}-${slugify(blueprint.title)}`,
    trackId: foundationTrack.id,
    title: blueprint.title,
    subtitle: blueprint.subtitle,
    summary: blueprint.summary,
    category: blueprint.category,
    difficulty: blueprint.difficulty,
    durationMinutes: 6 + (order % 4),
    orderIndex: order,
    vocabulary: blueprint.vocabulary,
    teachingTips: [
      "先跟着 0.75x 的慢速模式完整模仿 2 轮，再切回正常速度。",
      "保持肩膀和头部稳定，把动作重点留给手型和手臂方向。",
      "如果系统提示轨迹偏差，优先检查起点、终点和停顿是否与示范一致。"
    ],
    recognitionHints: [
      `本课重点观察 ${blueprint.targetHand === "both" ? "双手协同轨迹" : "主手手型变化"}。`,
      "进入练习前，确保上半身和双肩都完整出现在画面里。",
      "动作结束后停顿半秒，系统会更容易判断你是否通过。"
    ],
    previewGradient: blueprint.previewGradient,
    clipPath: "/models/sign-avatar.gltf",
    recognitionTemplate
  };
});

export const gestureClips: GestureClipSummary[] = lessons.map((lesson) => ({
  id: `clip-${lesson.id}`,
  lessonId: lesson.id,
  assetPath: lesson.clipPath,
  previewPath: lesson.clipPath,
  template: lesson.recognitionTemplate
}));

export const featuredLessons = lessons.slice(0, 3);

export function getLessonById(id: string) {
  return lessons.find((lesson) => lesson.id === id || lesson.slug === id);
}

export function getTrackById(id: string) {
  return tracks.find((track) => track.id === id || track.slug === id);
}

export function getLessonsByTrack(trackId?: string) {
  if (!trackId) {
    return lessons;
  }

  return lessons.filter((lesson) => lesson.trackId === trackId || foundationTrack.slug === trackId);
}

function createGestureTemplate(options: {
  id: string;
  preset: MotionPreset;
  targetHand: HandTarget;
  cueText: string;
  seed: number;
}): GestureTemplate {
  const params = presetParameters[options.preset];
  const fps = 14;
  const frameCount = 28;
  const frames = Array.from({ length: frameCount }, (_, index) =>
    createFrame(options.preset, options.targetHand, params, index / (frameCount - 1), options.seed)
  );

  return {
    id: options.id,
    fps,
    durationMs: Math.round((frameCount / fps) * 1000),
    targetHand: options.targetHand,
    expectedHands: options.targetHand === "both" ? 2 : 1,
    cueText: options.cueText,
    teachingRhythm: options.preset === "pulse" ? "稳住手型，轻微呼吸般张合" : "稳住起手，移动清晰，结束时稍作停顿",
    focusPoints: trackedFocusPoints,
    thresholds: {
      handShape: 64,
      trajectory: 66,
      orientation: 62,
      timing: 58,
      pass: 76
    },
    frames
  };
}

function createFrame(
  preset: MotionPreset,
  targetHand: HandTarget,
  params: { amplitudeX: number; amplitudeY: number; waveCount: number; openness: number; rotation: number },
  progress: number,
  seed: number
): SkeletonFrame {
  const rightShoulder = { x: 0.38, y: 0.42 };
  const leftShoulder = { x: -0.38, y: 0.42 };
  const pulse = Math.sin(progress * Math.PI * params.waveCount * 2);
  const ease = Math.sin(progress * Math.PI);
  const circleAngle = progress * Math.PI * 2;
  const randomShift = ((seed % 5) - 2) * 0.006;

  let rightWrist = { x: 0.18, y: 0.02 };
  let leftWrist = { x: -0.18, y: 0.06 };

  switch (preset) {
    case "wave":
      rightWrist = {
        x: 0.18 + Math.sin(progress * Math.PI * params.waveCount * 2) * params.amplitudeX,
        y: -0.05 - ease * params.amplitudeY
      };
      break;
    case "tap":
      rightWrist = {
        x: 0.12 + randomShift,
        y: -0.02 - Math.abs(pulse) * params.amplitudeY
      };
      break;
    case "arc":
      rightWrist = {
        x: 0.14 + (progress - 0.5) * params.amplitudeX,
        y: 0.04 - ease * params.amplitudeY
      };
      break;
    case "circle":
      rightWrist = {
        x: 0.12 + Math.cos(circleAngle) * params.amplitudeX * 0.45,
        y: -0.02 + Math.sin(circleAngle) * params.amplitudeY * 0.55
      };
      break;
    case "point":
      rightWrist = {
        x: 0.06 + ease * params.amplitudeX,
        y: 0.03 - Math.sin(progress * Math.PI * 0.9) * params.amplitudeY
      };
      break;
    case "lift":
      rightWrist = {
        x: 0.12 + Math.sin(progress * Math.PI) * params.amplitudeX * 0.4,
        y: 0.08 - ease * params.amplitudeY
      };
      break;
    case "cross":
      rightWrist = {
        x: 0.18 - ease * params.amplitudeX,
        y: 0.03 - Math.sin(progress * Math.PI * 1.2) * params.amplitudeY
      };
      leftWrist = {
        x: -0.18 + ease * params.amplitudeX * 0.7,
        y: 0.06 - Math.sin(progress * Math.PI * 1.2 + Math.PI / 4) * params.amplitudeY * 0.75
      };
      break;
    case "pulse":
      rightWrist = {
        x: 0.15 + Math.sin(progress * Math.PI * 2) * params.amplitudeX,
        y: -0.01 - Math.cos(progress * Math.PI * params.waveCount) * params.amplitudeY
      };
      break;
  }

  const rightElbow = midpoint(rightShoulder, rightWrist, 0.55, -0.08);
  const leftElbow = midpoint(leftShoulder, leftWrist, 0.55, -0.08);
  const rightHand = createHand(rightWrist, params.openness, params.rotation + pulse * 0.14, "right", targetHand);
  const leftHand = createHand(leftWrist, params.openness * 0.9, -params.rotation - pulse * 0.1, "left", targetHand);

  return {
    timestamp: progress * 2000,
    points: {
      nose: { x: randomShift * 0.5, y: 0.94 },
      leftShoulder,
      rightShoulder,
      leftElbow,
      rightElbow,
      leftWrist,
      rightWrist,
      leftThumbTip: leftHand.thumb,
      leftIndexTip: leftHand.index,
      leftPinkyTip: leftHand.pinky,
      rightThumbTip: rightHand.thumb,
      rightIndexTip: rightHand.index,
      rightPinkyTip: rightHand.pinky
    }
  };
}

function createHand(
  wrist: VectorPoint,
  openness: number,
  rotation: number,
  side: "left" | "right",
  targetHand: HandTarget
) {
  const inactive = targetHand !== "both" && targetHand !== side;
  const scale = inactive ? 0.35 : 1;
  const direction = side === "right" ? 1 : -1;
  const spread = 0.1 * openness * scale;

  return {
    thumb: offset(wrist, direction * spread * 0.7, -spread * 0.35, rotation),
    index: offset(wrist, direction * spread * 1.35, -spread * 1.45, rotation),
    pinky: offset(wrist, direction * spread * 1.15, spread * 0.2, rotation)
  };
}

function midpoint(a: VectorPoint, b: VectorPoint, t: number, lift = 0) {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t + lift
  };
}

function offset(origin: VectorPoint, x: number, y: number, rotation: number) {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  return {
    x: origin.x + x * cos - y * sin,
    y: origin.y + x * sin + y * cos
  };
}

function slugify(value: string) {
  return value
    .replaceAll("/", "-")
    .replaceAll(" ", "-")
    .replace(/[^\w\u4e00-\u9fa5-]/g, "")
    .toLowerCase();
}