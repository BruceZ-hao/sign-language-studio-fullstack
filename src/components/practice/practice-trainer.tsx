"use client";

import Link from "next/link";
import { startTransition, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  LayoutDashboard,
  LoaderCircle,
  LogIn,
  RotateCcw,
  ScanSearch,
  Sparkles,
  Trophy
} from "lucide-react";
import { deriveCaptureStatus, scoreGestureAttempt, simulateFrameFromTemplate } from "@/lib/practice/scoring";
import { CaptureStatus, LessonSummary, PracticeResultResponse, PracticeScores, SkeletonFrame } from "@/lib/types";

type PracticeTrainerProps = {
  lesson: LessonSummary;
};

type CameraState = "idle" | "requesting" | "ready" | "blocked" | "unsupported";

type Landmark = {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
};

type HandResult = {
  handLandmarks?: Landmark[][];
  handednesses?: Array<Array<{ categoryName?: string }>>;
};

type PoseResult = {
  landmarks?: Landmark[][];
};

type VisionBundle = {
  hand: {
    detectForVideo: (video: HTMLVideoElement, timestamp: number) => HandResult;
  };
  pose: {
    detectForVideo: (video: HTMLVideoElement, timestamp: number) => PoseResult;
  };
};

type VisionModule = {
  FilesetResolver: {
    forVisionTasks: (path: string) => Promise<unknown>;
  };
  HandLandmarker: {
    createFromOptions: (fileset: unknown, options: Record<string, unknown>) => Promise<VisionBundle["hand"]>;
  };
  PoseLandmarker: {
    createFromOptions: (fileset: unknown, options: Record<string, unknown>) => Promise<VisionBundle["pose"]>;
  };
};

const ANALYSIS_INTERVAL_MS = 80;
const MAX_ANALYSIS_INTERVAL_MS = 140;
const BRIGHTNESS_SAMPLE_INTERVAL_MS = 450;
const BRIGHTNESS_SAMPLE_SIZE = { width: 24, height: 14 };

const defaultScore: PracticeScores = {
  overallScore: 0,
  handShapeScore: 0,
  trajectoryScore: 0,
  orientationScore: 0,
  timingScore: 0,
  passed: false,
  feedbackTags: ["打开摄像头后开始一次完整练习"],
  statusFlags: ["ready"]
};

const statusLabels: Record<CaptureStatus, string> = {
  ready: "识别就绪",
  "camera-blocked": "摄像头被拒绝",
  "no-device": "未发现摄像头",
  "low-light": "光线不足",
  "single-hand": "手部不完整",
  "out-of-frame": "上半身出框",
  performance: "设备压力较高",
  demo: "演示识别"
};

export function PracticeTrainer({ lesson }: PracticeTrainerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const rafRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const framesRef = useRef<SkeletonFrame[]>([]);
  const sessionIdRef = useRef<string | null>(null);
  const detectorsRef = useRef<VisionBundle | null>(null);
  const scoreRef = useRef<PracticeScores>(defaultScore);
  const statusFlagsRef = useRef<CaptureStatus[]>(["ready"]);
  const lastAnalysisAtRef = useRef(0);
  const analysisIntervalRef = useRef(ANALYSIS_INTERVAL_MS);
  const lastBrightnessSampleAtRef = useRef(0);
  const brightnessRef = useRef(0.65);
  const brightnessCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const brightnessContextRef = useRef<CanvasRenderingContext2D | null>(null);
  const lastStatusSignatureRef = useRef("ready");
  const lastScoreSignatureRef = useRef(buildScoreSignature(defaultScore));

  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [analysisMode, setAnalysisMode] = useState<"idle" | "mediapipe" | "demo">("idle");
  const [score, setScore] = useState<PracticeScores>(defaultScore);
  const [statusFlags, setStatusFlags] = useState<CaptureStatus[]>(["ready"]);
  const [message, setMessage] = useState("点击“开始练习”创建一次练习会话，并进行实时评分。");
  const [saving, setSaving] = useState(false);
  const [completion, setCompletion] = useState<PracticeResultResponse | null>(null);

  useEffect(() => {
    return () => {
      teardown();
    };
  }, []);

  async function startPractice() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState("unsupported");
      updateStatusFlags(["no-device"]);
      setCompletion(null);
      setMessage("当前浏览器不支持摄像头访问，请换用现代浏览器后再试。");
      return;
    }

    teardown(false);
    resetRealtimeState();
    framesRef.current = [];
    setSaving(false);
    setCompletion(null);
    setCameraState("requesting");
    setScore(defaultScore);
    setStatusFlags(["ready"]);
    setMessage("正在请求摄像头权限并初始化练习环境...");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 960, max: 1280 },
          height: { ideal: 540, max: 720 },
          frameRate: { ideal: 20, max: 24 }
        },
        audio: false
      });
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.contentHint = "motion";
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const sessionResponse = await fetch("/api/practice-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: lesson.id, trackId: lesson.trackId, deviceLabel: navigator.userAgent })
      });
      const session = await sessionResponse.json();
      sessionIdRef.current = session.id;
      setCameraState("ready");

      try {
        detectorsRef.current = await initializeVision();
        setAnalysisMode("mediapipe");
        setMessage("MediaPipe 已启动，系统会自动按设备负载调节识别频率，减轻运行压力。");
        runVisionLoop();
      } catch {
        setAnalysisMode("demo");
        setMessage("未能加载 MediaPipe 模型，已切换到演示识别模式，仍可体验练习流程。");
        runDemoLoop();
      }
    } catch {
      setCameraState("blocked");
      updateStatusFlags(["camera-blocked"]);
      setCompletion(null);
      setMessage("浏览器拒绝了摄像头权限。请重新授权后再试一次。");
    }
  }

  function resetPractice() {
    teardown();
    framesRef.current = [];
    sessionIdRef.current = null;
    setCompletion(null);
    setAnalysisMode("idle");
    setCameraState("idle");
    resetRealtimeState();
    setStatusFlags(["ready"]);
    setScore(defaultScore);
    setMessage("练习已重置，可以重新开始。建议先看左侧 3D 示范，再打开摄像头。");
  }

  function runVisionLoop() {
    const video = videoRef.current;
    const detectors = detectorsRef.current;
    if (!video || !detectors) {
      return;
    }

    const loop = () => {
      const now = performance.now();
      if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      const analysisInterval = analysisIntervalRef.current;
      if (lastAnalysisAtRef.current !== 0 && now - lastAnalysisAtRef.current < analysisInterval) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      const elapsed = lastAnalysisAtRef.current === 0 ? analysisInterval : now - lastAnalysisAtRef.current;
      lastAnalysisAtRef.current = now;

      const handResult = detectors.hand.detectForVideo(video, now);
      const poseResult = detectors.pose.detectForVideo(video, now);
      const brightness = sampleBrightness(video, now);
      const frame = buildFrameFromMediapipe(handResult, poseResult, now);
      const detectedHands = handResult?.handednesses?.length ?? handResult?.handLandmarks?.length ?? 0;
      const performanceLag = elapsed > analysisInterval * 1.65;
      analysisIntervalRef.current = performanceLag
        ? Math.min(MAX_ANALYSIS_INTERVAL_MS, analysisInterval + 10)
        : Math.max(ANALYSIS_INTERVAL_MS, analysisInterval - 5);

      const nextStatus = deriveCaptureStatus({
        expectedHands: lesson.recognitionTemplate.expectedHands,
        detectedHands,
        hasPose: Boolean(poseResult?.landmarks?.[0]),
        brightness,
        performanceLag
      });
      updateStatusFlags(nextStatus);

      if (frame) {
        pushFrame(frame, nextStatus);
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
  }

  function runDemoLoop() {
    let tick = 0;
    intervalRef.current = window.setInterval(() => {
      const frame = simulateFrameFromTemplate(lesson.recognitionTemplate, tick);
      const nextStatus = deriveCaptureStatus({
        expectedHands: lesson.recognitionTemplate.expectedHands,
        detectedHands: lesson.recognitionTemplate.expectedHands,
        hasPose: true,
        brightness: 0.65,
        performanceLag: false,
        demoMode: true
      });
      updateStatusFlags(nextStatus);
      pushFrame(frame, nextStatus);
      tick += 1;
    }, Math.round(1000 / Math.min(lesson.recognitionTemplate.fps, 12)));
  }

  function pushFrame(frame: SkeletonFrame, flags: CaptureStatus[]) {
    const frames = framesRef.current;
    frames.push(frame);
    if (frames.length > lesson.recognitionTemplate.frames.length) {
      frames.shift();
    }

    const nextScore = scoreGestureAttempt(frames, lesson.recognitionTemplate, flags);
    scoreRef.current = nextScore;
    const signature = buildScoreSignature(nextScore);
    if (signature !== lastScoreSignatureRef.current) {
      lastScoreSignatureRef.current = signature;
      setScore(nextScore);
    }
  }

  function finishPractice() {
    teardown(false);
    if (!sessionIdRef.current) {
      setMessage("当前还没有可提交的练习记录，请先开始一次练习。");
      return;
    }

    const currentScore = scoreRef.current;
    const currentStatusFlags = statusFlagsRef.current;

    setSaving(true);
    setCompletion(null);
    startTransition(async () => {
      try {
        const response = await fetch(`/api/practice-sessions/${sessionIdRef.current}/result`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lessonId: lesson.id,
            trackId: lesson.trackId,
            overallScore: currentScore.overallScore,
            handShapeScore: currentScore.handShapeScore,
            trajectoryScore: currentScore.trajectoryScore,
            orientationScore: currentScore.orientationScore,
            timingScore: currentScore.timingScore,
            passed: currentScore.passed,
            feedbackTags: currentScore.feedbackTags,
            statusFlags: currentStatusFlags
          })
        });

        const payload = (await response.json()) as PracticeResultResponse;
        if (!response.ok) {
          throw new Error();
        }

        setCompletion(payload);

        if (payload.savedProgress === false) {
          setMessage(
            currentScore.passed
              ? "本轮评分已完成。登录后可保存这次通过记录，并在学习中心获得下一课推荐。"
              : "本轮评分已完成。登录后可保存这次练习结果，持续累计你的学习进度。"
          );
          return;
        }

        setMessage(
          currentScore.passed ? "练习已保存，恭喜通过本课。可以继续下一课了。" : "练习已保存。根据建议再做一轮，分数会更稳。"
        );
      } catch {
        setCompletion(null);
        setMessage("本次练习评分已完成，但保存结果时失败了，请稍后再试。");
      } finally {
        setSaving(false);
      }
    });
  }

  function sampleBrightness(video: HTMLVideoElement, now: number) {
    if (now - lastBrightnessSampleAtRef.current < BRIGHTNESS_SAMPLE_INTERVAL_MS) {
      return brightnessRef.current;
    }

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      return brightnessRef.current;
    }

    if (!brightnessCanvasRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = BRIGHTNESS_SAMPLE_SIZE.width;
      canvas.height = BRIGHTNESS_SAMPLE_SIZE.height;
      brightnessCanvasRef.current = canvas;
      brightnessContextRef.current = canvas.getContext("2d", { willReadFrequently: true });
    }

    const context = brightnessContextRef.current;
    const canvas = brightnessCanvasRef.current;
    if (!context || !canvas) {
      return brightnessRef.current;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let total = 0;
    for (let index = 0; index < data.length; index += 4) {
      total += (data[index] + data[index + 1] + data[index + 2]) / 3;
    }

    lastBrightnessSampleAtRef.current = now;
    brightnessRef.current = total / (data.length / 4) / 255;
    return brightnessRef.current;
  }

  function updateStatusFlags(nextStatus: CaptureStatus[]) {
    statusFlagsRef.current = nextStatus;
    const signature = nextStatus.join("|");
    if (signature !== lastStatusSignatureRef.current) {
      lastStatusSignatureRef.current = signature;
      setStatusFlags(nextStatus);
    }
  }

  function resetRealtimeState() {
    analysisIntervalRef.current = ANALYSIS_INTERVAL_MS;
    lastAnalysisAtRef.current = 0;
    lastBrightnessSampleAtRef.current = 0;
    brightnessRef.current = 0.65;
    statusFlagsRef.current = ["ready"];
    scoreRef.current = defaultScore;
    lastStatusSignatureRef.current = "ready";
    lastScoreSignatureRef.current = buildScoreSignature(defaultScore);
  }

  function teardown(resetVideo = true) {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    detectorsRef.current = null;
    analysisIntervalRef.current = ANALYSIS_INTERVAL_MS;
    lastAnalysisAtRef.current = 0;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.pause();
      if (resetVideo) {
        videoRef.current.srcObject = null;
      }
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
      <section className="card-surface overflow-hidden rounded-[2rem] p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-coral-500">实时练习</p>
            <h2 className="section-title mt-2 text-2xl font-semibold text-ink-900">摄像头识别与即时反馈</h2>
          </div>
          <div className="rounded-full bg-white/85 px-4 py-2 text-sm font-medium text-slate-600 shadow-soft">
            {analysisMode === "mediapipe" ? "MediaPipe 轻量评分" : analysisMode === "demo" ? "演示识别" : "等待开始"}
          </div>
        </div>

        <div className="video-mask mt-5 overflow-hidden rounded-[1.8rem] bg-slate-950">
          <div className="relative h-[420px]">
            <video ref={videoRef} className="h-full w-full object-cover" muted playsInline disablePictureInPicture />
            {cameraState !== "ready" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/72 text-center text-white">
                {cameraState === "requesting" ? <LoaderCircle className="h-10 w-10 animate-spin" /> : <Camera className="h-10 w-10" />}
                <p className="max-w-sm text-sm leading-6 text-slate-100">
                  {cameraState === "idle" && "开始练习后会创建练习会话，并实时分析你的手型、轨迹、朝向与节奏。"}
                  {cameraState === "requesting" && "正在初始化摄像头与识别模型，请稍等..."}
                  {cameraState === "blocked" && "摄像头权限被拒绝，请在浏览器地址栏重新授权。"}
                  {cameraState === "unsupported" && "当前浏览器不支持摄像头采集，请换到现代浏览器后再试。"}
                </p>
              </div>
            ) : null}
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              {statusFlags.map((flag) => (
                <span
                  key={flag}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    flag === "ready"
                      ? "bg-lagoon-500 text-white"
                      : flag === "demo"
                        ? "bg-coral-100 text-coral-500"
                        : "bg-white/90 text-slate-700"
                  }`}
                >
                  {statusLabels[flag]}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              void startPractice();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-900/90"
          >
            <ScanSearch className="h-4 w-4" />
            开始练习
          </button>
          <button
            type="button"
            onClick={finishPractice}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-lagoon-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-lagoon-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            完成本轮
          </button>
          <button
            type="button"
            onClick={resetPractice}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-coral-200 hover:text-coral-500"
          >
            <RotateCcw className="h-4 w-4" />
            重置
          </button>
        </div>
      </section>

      <section className="space-y-5">
        <div className="card-surface rounded-[2rem] p-5">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-coral-500" />
            <h3 className="text-lg font-semibold text-ink-900">四维评分</h3>
          </div>
          <div className="mt-5 space-y-4">
            <ScoreRow label="手型" value={score.handShapeScore} />
            <ScoreRow label="轨迹" value={score.trajectoryScore} />
            <ScoreRow label="朝向" value={score.orientationScore} />
            <ScoreRow label="节奏" value={score.timingScore} />
          </div>
          <div className="mt-6 rounded-[1.6rem] bg-white/80 px-4 py-4 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">综合评分</span>
              <span className="text-3xl font-semibold text-ink-900">{score.overallScore}</span>
            </div>
            <p
              className={`mt-3 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                score.passed ? "bg-lagoon-50 text-lagoon-700" : "bg-coral-100 text-coral-500"
              }`}
            >
              {score.passed ? "当前动作已达到通过线" : "还可以再优化一轮"}
            </p>
          </div>
        </div>

        <div className="card-surface rounded-[2rem] p-5">
          <div className="flex items-center gap-3 text-coral-500">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="text-lg font-semibold text-ink-900">纠错建议</h3>
          </div>
          <div className="mt-4 space-y-3">
            {score.feedbackTags.map((tag) => (
              <div key={tag} className="rounded-[1.2rem] bg-white/80 px-4 py-3 text-sm leading-6 text-slate-600 shadow-soft">
                {tag}
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-[1.4rem] border border-dashed border-slate-200 bg-white/55 px-4 py-4 text-sm leading-6 text-slate-600">
            {message}
          </div>
        </div>

        {completion ? (
          <CompletionActions
            lesson={lesson}
            score={score}
            completion={completion}
            onRetry={() => {
              void startPractice();
            }}
          />
        ) : null}
      </section>
    </div>
  );
}

function ScoreRow({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-slate-600">
        <span>{label}</span>
        <span className="font-semibold text-ink-900">{value}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-gradient-to-r from-lagoon-400 to-coral-500" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function CompletionActions({
  lesson,
  score,
  completion,
  onRetry
}: {
  lesson: LessonSummary;
  score: PracticeScores;
  completion: PracticeResultResponse;
  onRetry: () => void;
}) {
  const retryFocus = score.feedbackTags.slice(0, 2).join("、");

  const title =
    completion.savedProgress === false
      ? score.passed
        ? "本轮已完成，登录后可保存"
        : "本轮已完成，登录可保留结果"
      : score.passed
        ? completion.recommendedLesson
          ? "下一课已经准备好了"
          : "这一阶段已经顺利通关"
        : "再练一轮会更稳";

  const description =
    completion.savedProgress === false
      ? score.passed
        ? "游客模式不会写入学习中心。登录后即可保存这次通过记录，并继续拿到推荐下一课。"
        : "这次练习已完成，但游客模式不会保留结果。登录后可持续累积你的分数、记录和推荐。"
      : score.passed
        ? completion.recommendedLesson
          ? `本轮成绩已保存，建议接着学习“${completion.recommendedLesson.title}”，把刚建立起来的动作节奏继续巩固。`
          : "本轮成绩已保存，当前阶段课程已经全部完成。去学习中心看看整体完成率和最近记录吧。"
        : `本轮结果已保存。建议优先重练：${retryFocus || "手型稳定度和动作停顿"}。`;

  return (
    <div className="mesh-bg card-surface rounded-[2rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-full ${
                completion.savedProgress === false
                  ? "bg-coral-100 text-coral-500"
                  : score.passed
                    ? "bg-lagoon-50 text-lagoon-700"
                    : "bg-slate-100 text-slate-700"
              }`}
            >
              {completion.savedProgress === false ? (
                <LogIn className="h-5 w-5" />
              ) : score.passed ? (
                <Trophy className="h-5 w-5" />
              ) : (
                <RotateCcw className="h-5 w-5" />
              )}
            </span>
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.3em] text-lagoon-700">完成本轮后</p>
              <h3 className="mt-1 text-2xl font-semibold text-ink-900">{title}</h3>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">{description}</p>
        </div>
        <div className="rounded-[1.4rem] bg-white/80 px-4 py-3 text-right shadow-soft">
          <div className="text-xs uppercase tracking-[0.25em] text-slate-500">本轮成绩</div>
          <div className="mt-2 text-3xl font-semibold text-ink-900">{score.overallScore}</div>
          <div className={`mt-2 text-sm font-medium ${score.passed ? "text-lagoon-700" : "text-coral-500"}`}>
            {completion.savedProgress ? "已写入学习中心" : "游客模式未保存"}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        {completion.savedProgress === false ? (
          <Link
            href="/signin"
            className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-900/90"
          >
            <LogIn className="h-4 w-4" />
            登录保存本次进度
          </Link>
        ) : score.passed ? (
          completion.recommendedLesson ? (
            <Link
              href={`/lessons/${completion.recommendedLesson.id}`}
              className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-900/90"
            >
              下一课：{completion.recommendedLesson.title}
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <Link
              href="/progress"
              className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-900/90"
            >
              前往学习中心
              <LayoutDashboard className="h-4 w-4" />
            </Link>
          )
        ) : (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-900/90"
          >
            <RotateCcw className="h-4 w-4" />
            再练一轮
          </button>
        )}

        {completion.savedProgress === false || !score.passed ? (
          <Link
            href={`/lessons/${lesson.id}`}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
          >
            <BookOpen className="h-4 w-4" />
            返回课程
          </Link>
        ) : (
          <Link
            href="/progress"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
          >
            <LayoutDashboard className="h-4 w-4" />
            学习中心
          </Link>
        )}
      </div>
    </div>
  );
}

async function initializeVision(): Promise<VisionBundle> {
  const visionImportPath = "/vendor/mediapipe/vision_bundle.mjs";
  const vision = (await import(/* webpackIgnore: true */ visionImportPath)) as VisionModule;
  const filesetResolver = await vision.FilesetResolver.forVisionTasks("/vendor/mediapipe/wasm");
  const hand = await vision.HandLandmarker.createFromOptions(filesetResolver, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
    },
    runningMode: "VIDEO",
    numHands: 2,
    minHandDetectionConfidence: 0.45,
    minTrackingConfidence: 0.4,
    minHandPresenceConfidence: 0.35
  });
  const pose = await vision.PoseLandmarker.createFromOptions(filesetResolver, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task"
    },
    runningMode: "VIDEO",
    numPoses: 1,
    minPoseDetectionConfidence: 0.45,
    minTrackingConfidence: 0.35,
    minPosePresenceConfidence: 0.35
  });

  return { hand, pose };
}

function buildFrameFromMediapipe(handResult: HandResult, poseResult: PoseResult, timestamp: number): SkeletonFrame | null {
  const pose = poseResult?.landmarks?.[0];
  const points: SkeletonFrame["points"] = {};

  if (pose) {
    points.nose = mapPoint(pose[0]);
    points.leftShoulder = mapPoint(pose[11]);
    points.rightShoulder = mapPoint(pose[12]);
    points.leftElbow = mapPoint(pose[13]);
    points.rightElbow = mapPoint(pose[14]);
    points.leftWrist = mapPoint(pose[15]);
    points.rightWrist = mapPoint(pose[16]);
  }

  const hands = handResult?.handLandmarks ?? [];
  const handednesses = handResult?.handednesses ?? [];
  hands.forEach((landmarks, index) => {
    const label = handednesses[index]?.[0]?.categoryName?.toLowerCase?.() ?? "right";
    const prefix = label.includes("left") ? "left" : "right";
    points[`${prefix}Wrist` as keyof typeof points] = mapPoint(landmarks[0]);
    points[`${prefix}ThumbTip` as keyof typeof points] = mapPoint(landmarks[4]);
    points[`${prefix}IndexTip` as keyof typeof points] = mapPoint(landmarks[8]);
    points[`${prefix}PinkyTip` as keyof typeof points] = mapPoint(landmarks[20]);
  });

  if (Object.keys(points).length === 0) {
    return null;
  }

  return { timestamp, points };
}

function mapPoint(point?: Landmark) {
  if (!point) {
    return undefined;
  }

  return {
    x: point.x - 0.5,
    y: point.y,
    z: point.z,
    visibility: point.visibility
  };
}

function buildScoreSignature(score: PracticeScores) {
  return [
    score.overallScore,
    score.handShapeScore,
    score.trajectoryScore,
    score.orientationScore,
    score.timingScore,
    score.passed ? 1 : 0,
    score.feedbackTags.join("~"),
    score.statusFlags.join("~")
  ].join("|");
}