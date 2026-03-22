"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line, OrbitControls } from "@react-three/drei";
import { Pause, Play, RotateCcw, ScanFace, StepForward } from "lucide-react";
import { Group } from "three";
import { LessonSummary } from "@/lib/types";

type GestureStageProps = {
  lesson: LessonSummary;
  compact?: boolean;
};

const MAX_STAGE_DPR = {
  regular: 1.35,
  compact: 1.1
};

const PLAYBACK_FPS_CAP = {
  regular: 16,
  compact: 12
};

export function GestureStage({ lesson, compact = false }: GestureStageProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [frameIndex, setFrameIndex] = useState(0);
  const [mirror, setMirror] = useState(false);
  const maxDpr = compact ? MAX_STAGE_DPR.compact : MAX_STAGE_DPR.regular;

  useEffect(() => {
    setFrameIndex(0);
  }, [lesson.id]);

  return (
    <section className="card-surface rounded-[2rem] p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-lagoon-700">3D 示范舞台</p>
          <h3 className="section-title mt-2 text-2xl font-semibold text-ink-900">{lesson.title} 动作拆解</h3>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">{lesson.recognitionTemplate.teachingRhythm}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ControlButton label={isPlaying ? "暂停" : "播放"} onClick={() => setIsPlaying((value) => !value)}>
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </ControlButton>
          <ControlButton label="单步" onClick={() => setFrameIndex((value) => (value + 1) % lesson.recognitionTemplate.frames.length)}>
            <StepForward className="h-4 w-4" />
          </ControlButton>
          <ControlButton label={mirror ? "取消镜像" : "镜像对照"} onClick={() => setMirror((value) => !value)}>
            <ScanFace className="h-4 w-4" />
          </ControlButton>
          <ControlButton label="重置" onClick={() => setFrameIndex(0)}>
            <RotateCcw className="h-4 w-4" />
          </ControlButton>
        </div>
      </div>

      <div className={`mt-5 overflow-hidden rounded-[1.8rem] bg-[#edf8f5] ${compact ? "h-[320px]" : "h-[420px]"}`}>
        <Canvas
          camera={{ position: [0, 0.1, 3.3], fov: 38 }}
          dpr={[1, maxDpr]}
          frameloop={isPlaying ? "always" : "demand"}
          flat
          gl={{ antialias: false, alpha: true, powerPreference: "low-power", stencil: false }}
          performance={{ min: 0.65 }}
        >
          <color attach="background" args={["#edf8f5"]} />
          <hemisphereLight intensity={1.05} color="#ffffff" groundColor="#b4dbd5" />
          <directionalLight intensity={1.1} position={[2, 3, 2]} />
          <directionalLight intensity={0.55} position={[-2, 1, 2]} color="#ffd7c2" />
          <AnimatedTutor
            lesson={lesson}
            compact={compact}
            isPlaying={isPlaying}
            speed={speed}
            frameIndex={frameIndex}
            onFrameChange={setFrameIndex}
            mirror={mirror}
          />
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            enableDamping={false}
            rotateSpeed={0.55}
            minPolarAngle={Math.PI / 2.6}
            maxPolarAngle={Math.PI / 1.75}
          />
        </Canvas>
      </div>

      <div className="mt-4 flex items-center gap-4 rounded-[1.5rem] bg-white/75 px-4 py-3 text-sm text-slate-600">
        <span>播放速度</span>
        {[0.75, 1, 1.25].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setSpeed(value)}
            className={`rounded-full px-3 py-1.5 font-medium transition ${
              speed === value ? "bg-lagoon-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {value}x
          </button>
        ))}
        <div className="ml-auto text-xs text-slate-500">流畅优先渲染，逐帧观察手型、轨迹与停顿点。</div>
      </div>
    </section>
  );
}

function AnimatedTutor({
  lesson,
  compact,
  isPlaying,
  speed,
  frameIndex,
  onFrameChange,
  mirror
}: {
  lesson: LessonSummary;
  compact: boolean;
  isPlaying: boolean;
  speed: number;
  frameIndex: number;
  onFrameChange: (index: number) => void;
  mirror: boolean;
}) {
  const groupRef = useRef<Group>(null);
  const elapsedRef = useRef(0);
  const totalFrames = lesson.recognitionTemplate.frames.length;
  const playbackFps = Math.min(
    lesson.recognitionTemplate.fps,
    compact ? PLAYBACK_FPS_CAP.compact : PLAYBACK_FPS_CAP.regular
  );
  const mappedFrames = useMemo(
    () => lesson.recognitionTemplate.frames.map((frame) => mapFramePoints(frame.points, mirror)),
    [lesson.recognitionTemplate.frames, mirror]
  );

  useEffect(() => {
    elapsedRef.current = 0;
  }, [lesson.id, speed, playbackFps]);

  useFrame((_, delta) => {
    if (!isPlaying) {
      return;
    }

    elapsedRef.current += Math.min(delta, 0.08) * speed;
    const nextIndex = Math.floor(elapsedRef.current * playbackFps) % totalFrames;
    if (nextIndex !== frameIndex) {
      onFrameChange(nextIndex);
    }
  });

  const points = mappedFrames[frameIndex] ?? mappedFrames[0];

  return (
    <group ref={groupRef} position={[0, -0.25, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.45, 0]}>
        <circleGeometry args={[1.48, 40]} />
        <meshStandardMaterial color="#e4f8f2" />
      </mesh>
      <mesh position={[0, -0.35, -0.18]}>
        <sphereGeometry args={[0.92, 20, 20]} />
        <meshBasicMaterial color="#d3efe8" transparent opacity={0.45} />
      </mesh>
      <Float speed={compact ? 1.7 : 2.1} rotationIntensity={compact ? 0.05 : 0.08} floatIntensity={compact ? 0.08 : 0.12}>
        <mesh position={[0, 0.86, 0]}>
          <sphereGeometry args={[0.23, 20, 20]} />
          <meshStandardMaterial color="#f7c9b7" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <capsuleGeometry args={[0.23, 0.72, 8, 12]} />
          <meshStandardMaterial color="#1d8f82" roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.55, 0]}>
          <capsuleGeometry args={[0.25, 0.62, 8, 12]} />
          <meshStandardMaterial color="#fff4e8" roughness={0.45} />
        </mesh>

        <Line color="#17453f" lineWidth={6} points={[points.leftShoulder, points.leftElbow, points.leftWrist]} />
        <Line color="#17453f" lineWidth={6} points={[points.rightShoulder, points.rightElbow, points.rightWrist]} />
        <Line color="#17453f" lineWidth={5} points={[points.leftShoulder, [0, 0.45, 0], points.rightShoulder]} />

        {Object.values(points).map((point, index) => (
          <mesh key={index} position={point}>
            <sphereGeometry args={[index < 5 ? 0.06 : 0.045, 12, 12]} />
            <meshStandardMaterial color={index < 5 ? "#ffe6dc" : "#ffd2bf"} />
          </mesh>
        ))}
      </Float>
    </group>
  );
}

function mapFramePoints(
  points: LessonSummary["recognitionTemplate"]["frames"][number]["points"],
  mirror: boolean
) {
  const convert = (key: keyof typeof points, fallback: [number, number, number]) => {
    const point = points[key];
    if (!point) {
      return fallback;
    }

    const x = (mirror ? -point.x : point.x) * 1.6;
    const y = (0.55 - point.y) * 1.55;
    const z = (point.z ?? 0) * 1.2;

    return [x, y, z] as [number, number, number];
  };

  return {
    leftShoulder: convert("leftShoulder", [-0.62, 0.42, 0]),
    rightShoulder: convert("rightShoulder", [0.62, 0.42, 0]),
    leftElbow: convert("leftElbow", [-0.75, 0.06, 0]),
    rightElbow: convert("rightElbow", [0.75, 0.06, 0]),
    leftWrist: convert("leftWrist", [-0.58, -0.32, 0]),
    rightWrist: convert("rightWrist", [0.58, -0.32, 0]),
    leftThumbTip: convert("leftThumbTip", [-0.52, -0.4, 0]),
    rightThumbTip: convert("rightThumbTip", [0.52, -0.4, 0]),
    leftIndexTip: convert("leftIndexTip", [-0.46, -0.46, 0]),
    rightIndexTip: convert("rightIndexTip", [0.46, -0.46, 0]),
    leftPinkyTip: convert("leftPinkyTip", [-0.64, -0.36, 0]),
    rightPinkyTip: convert("rightPinkyTip", [0.64, -0.36, 0])
  };
}

function ControlButton({
  children,
  label,
  onClick
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-lagoon-200 hover:text-lagoon-700"
    >
      {children}
      {label}
    </button>
  );
}