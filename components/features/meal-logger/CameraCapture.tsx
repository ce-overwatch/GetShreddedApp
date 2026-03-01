"use client";

import { useRef, useEffect, useCallback, useReducer } from "react";
import { X, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface CameraCaptureProps {
  open: boolean;
  onCapture: (base64: string) => void;
  onClose: () => void;
}

type State = { error: string | null };
type Action = { type: "clear" } | { type: "error"; message: string };

function reducer(_state: State, action: Action): State {
  switch (action.type) {
    case "clear":
      return { error: null };
    case "error":
      return { error: action.message };
  }
}

export function CameraCapture({ open, onCapture, onClose }: CameraCaptureProps) {
  const { t } = useTranslations();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, dispatch] = useReducer(reducer, { error: null });

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!open) {
      stopStream();
      return;
    }

    let cancelled = false;
    dispatch({ type: "clear" });

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        if (!cancelled) {
          dispatch({ type: "error", message: t.meals.camera.permission });
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [open, stopStream, t.meals.camera.permission]);

  function handleCapture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    const base64 = canvas.toDataURL("image/jpeg", 0.85);
    stopStream();
    onCapture(base64);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black" data-testid="camera-capture">
      {state.error ? (
        <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="text-sm text-white">{state.error}</p>
          <Button variant="secondary" onClick={onClose}>
            {t.common.close}
          </Button>
        </div>
      ) : (
        <>
          {/* Camera stream */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
          />

          {/* Framing overlay */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {/* Dark mask outside the frame */}
            <defs>
              <mask id="frameMask">
                <rect width="100" height="100" fill="white" />
                <rect x="15" y="25" width="70" height="50" rx="3" fill="black" />
              </mask>
            </defs>
            <rect
              width="100"
              height="100"
              fill="rgba(0,0,0,0.5)"
              mask="url(#frameMask)"
            />

            {/* Corner brackets */}
            {/* Top-left */}
            <path d="M15,30 L15,25 L20,25" fill="none" stroke="white" strokeWidth="0.5" />
            {/* Top-right */}
            <path d="M80,25 L85,25 L85,30" fill="none" stroke="white" strokeWidth="0.5" />
            {/* Bottom-left */}
            <path d="M15,70 L15,75 L20,75" fill="none" stroke="white" strokeWidth="0.5" />
            {/* Bottom-right */}
            <path d="M80,75 L85,75 L85,70" fill="none" stroke="white" strokeWidth="0.5" />
          </svg>

          {/* Instruction text */}
          <p className="absolute left-0 right-0 top-[18%] text-center text-sm font-medium text-white drop-shadow-lg">
            {t.meals.snapLog.instructions}
          </p>

          {/* Hidden canvas for capture */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Controls */}
          <div className="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-6">
            <Button
              variant="ghost"
              size="icon"
              className="h-12 w-12 rounded-full text-white hover:bg-white/20"
              onClick={() => {
                stopStream();
                onClose();
              }}
              aria-label={t.common.cancel}
            >
              <X className="h-6 w-6" />
            </Button>
            <button
              type="button"
              onClick={handleCapture}
              className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-white/20 transition-colors hover:bg-white/40"
              aria-label={t.meals.snapLog.capture}
              data-testid="camera-capture-button"
            >
              <Camera className="h-7 w-7 text-white" />
            </button>
            <div className="h-12 w-12" /> {/* Spacer for centering */}
          </div>
        </>
      )}
    </div>
  );
}
