"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, LoaderCircle, ShieldAlert } from "lucide-react";

type PreviewStatus = "idle" | "requesting" | "ready" | "blocked" | "unsupported";

export function LiveCameraPreview() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<PreviewStatus>("idle");

  useEffect(() => {
    return () => {
      releaseStream(null);
    };
  }, []);

  async function openCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      return;
    }

    if (streamRef.current) {
      setStatus("ready");
      return;
    }

    setStatus("requesting");

    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640, max: 960 },
          height: { ideal: 360, max: 540 },
          frameRate: { ideal: 15, max: 18 }
        },
        audio: false
      });

      const videoTrack = nextStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.contentHint = "motion";
      }

      streamRef.current = nextStream;
      if (videoRef.current) {
        videoRef.current.srcObject = nextStream;
        await videoRef.current.play();
      }

      setStatus("ready");
    } catch {
      releaseStream("blocked");
    }
  }

  function closeCamera() {
    releaseStream("idle");
  }

  function releaseStream(nextStatus: PreviewStatus | null) {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (nextStatus) {
      setStatus(nextStatus);
    }
  }

  return (
    <section className="card-surface rounded-[2rem] p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-coral-500">实时预览</p>
          <h3 className="section-title mt-2 text-2xl font-semibold text-ink-900">打开摄像头，对照动作站位</h3>
        </div>
        <button
          type="button"
          onClick={() => {
            if (status === "ready") {
              closeCamera();
              return;
            }

            void openCamera();
          }}
          disabled={status === "requesting"}
          className="rounded-full bg-lagoon-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-lagoon-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {status === "ready" ? "关闭预览" : status === "requesting" ? "正在开启" : "开启预览"}
        </button>
      </div>

      <div className="video-mask mt-5 overflow-hidden rounded-[1.8rem] bg-slate-900/90">
        <div className="relative h-[340px]">
          <video ref={videoRef} className="h-full w-full object-cover" muted playsInline disablePictureInPicture />
          {status !== "ready" ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/65 text-center text-white">
              {status === "idle" ? <Camera className="h-10 w-10" /> : null}
              {status === "requesting" ? <LoaderCircle className="h-10 w-10 animate-spin" /> : null}
              {status === "blocked" ? <ShieldAlert className="h-10 w-10" /> : null}
              {status === "unsupported" ? <CameraOff className="h-10 w-10" /> : null}
              <p className="max-w-sm text-sm leading-6 text-slate-100">
                {status === "idle" && "预览会帮你检查站位是否居中、肩膀是否完整入镜。"}
                {status === "requesting" && "正在以轻量分辨率开启摄像头，尽量减少设备压力。"}
                {status === "blocked" && "浏览器拒绝了摄像头权限，请在地址栏重新授权后再试。"}
                {status === "unsupported" && "当前设备不支持摄像头访问，请换用支持 MediaDevices 的浏览器。"}
              </p>
            </div>
          ) : (
            <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 shadow-soft">
              低功耗预览已开启
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <PreviewTip title="站位" description="上半身和双肩完整入镜，便于识别轨迹基准。" />
        <PreviewTip title="光线" description="尽量让光源位于正前方，避免侧逆光影响手型判断。" />
        <PreviewTip title="性能" description="预览会自动降到轻量分辨率，确认站位后可直接关闭。" />
      </div>
    </section>
  );
}

function PreviewTip({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-[1.4rem] border border-white/70 bg-white/75 px-4 py-4 text-sm text-slate-600 shadow-soft">
      <div className="font-semibold text-ink-900">{title}</div>
      <p className="mt-2 leading-6">{description}</p>
    </div>
  );
}