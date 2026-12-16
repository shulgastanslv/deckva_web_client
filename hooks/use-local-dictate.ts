"use client";

import { useRef, useState } from "react";
import type { VoiceStatus } from "@/components/chat/voice-input";

const MAX_SECONDS = 60;

/** Records the mic, measures its level, and transcribes with the local Whisper model. */
export function useLocalDictate(onText: (text: string) => void, language: string) {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [level, setLevel] = useState(0);
  const [startedAt, setStartedAt] = useState<number>();
  const finish = useRef<(send: boolean) => void>(() => {});
  const languageRef = useRef(language);
  const onTextRef = useRef(onText);
  languageRef.current = language;
  onTextRef.current = onText;

  const start = async () => {
    if (status === "listening" || status === "transcribing") return;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
    } catch {
      setStatus("blocked");
      return;
    }

    const audio = new AudioContext();
    const analyser = audio.createAnalyser();
    analyser.fftSize = 1024;
    audio.createMediaStreamSource(stream).connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    const meter = window.setInterval(() => {
      analyser.getByteTimeDomainData(samples);
      let peak = 0;
      for (let i = 0; i < samples.length; i++) {
        const delta = Math.abs(samples[i]! - 128);
        if (delta > peak) peak = delta;
      }
      setLevel(peak / 128);
    }, 80);

    const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";
    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.start();
    const started = Date.now();
    setStartedAt(started);
    setStatus("listening");

    const cap = window.setTimeout(() => finish.current(true), MAX_SECONDS * 1000);

    finish.current = (send) => {
      window.clearTimeout(cap);
      window.clearInterval(meter);
      setLevel(0);
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        void audio.close();
        if (!send) {
          setStatus("idle");
          setStartedAt(undefined);
          return;
        }
        setStatus("transcribing");
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          const pcm = await toMono16k(blob);
          if (pcm.length < 16000 * 0.35 || rms(pcm) < 0.008) {
            setStatus("error");
            return;
          }
          const bytes = new Uint8Array(pcm.byteLength);
          bytes.set(new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength));
          const response = await fetch(`/api/transcribe?lang=${encodeURIComponent(languageRef.current)}`, {
            method: "POST",
            headers: { "content-type": "application/octet-stream" },
            body: bytes,
          });
          if (!response.ok) throw new Error(String(response.status));
          const data = (await response.json()) as { text?: string };
          const text = data.text?.trim() ?? "";
          if (!text) {
            setStatus("error");
            return;
          }
          onTextRef.current(text);
          setStatus("idle");
          setStartedAt(undefined);
        } catch {
          setStatus("error");
        }
      };
      if (recorder.state !== "inactive") recorder.stop();
      else {
        stream.getTracks().forEach((track) => track.stop());
        void audio.close();
        setStatus("idle");
      }
    };
  };

  const dismiss = () => {
    if (status === "listening" || status === "transcribing") {
      finish.current(false);
      return;
    }
    setStatus("idle");
    setStartedAt(undefined);
  };

  return {
    status,
    level,
    startedAt,
    start,
    stop: () => finish.current(true),
    cancel: dismiss,
    dismiss,
  };
}

function rms(samples: Float32Array): number {
  let sum = 0;
  const step = 16;
  let count = 0;
  for (let i = 0; i < samples.length; i += step) {
    const value = samples[i]!;
    sum += value * value;
    count += 1;
  }
  return count === 0 ? 0 : Math.sqrt(sum / count);
}

async function toMono16k(blob: Blob): Promise<Float32Array> {
  const audio = new AudioContext();
  try {
    const decoded = await audio.decodeAudioData(await blob.arrayBuffer());
    const length = Math.max(1, Math.ceil(decoded.duration * 16000));
    const offline = new OfflineAudioContext(1, length, 16000);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start();
    const rendered = await offline.startRendering();
    return rendered.getChannelData(0);
  } finally {
    await audio.close();
  }
}
