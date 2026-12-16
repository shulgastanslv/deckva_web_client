"use client";

import { useCallback, useRef, useState } from "react";

import type { VoiceStatus } from "@/components/voice-input";

const TARGET_RATE = 16000;
const MIN_SECONDS = 0.3;

function mergeFloat32(chunks: Float32Array[]): Float32Array {
  const len = chunks.reduce((n, c) => n + c.length, 0);
  const out = new Float32Array(len);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function downsample(
  input: Float32Array,
  fromRate: number,
  toRate: number,
): Float32Array {
  if (fromRate === toRate) return input;
  const ratio = fromRate / toRate;
  const newLen = Math.floor(input.length / ratio);
  const result = new Float32Array(newLen);
  for (let i = 0; i < newLen; i++) {
    result[i] = input[Math.floor(i * ratio)] ?? 0;
  }
  return result;
}

export function useDictate({
  language,
  onText,
}: {
  language: "english" | "russian";
  onText: (text: string) => void;
}) {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [level, setLevel] = useState(0);
  const [startedAt, setStartedAt] = useState<number>();
  const finishRef = useRef<(send: boolean) => void>(() => undefined);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  const start = useCallback(async () => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          channelCount: 1,
        },
      });
    } catch {
      setStatus("blocked");
      return;
    }

    const ctx = new AudioContext();
    const sampleRate = ctx.sampleRate;
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);

    const meterSamples = new Uint8Array(analyser.fftSize);
    const meter = window.setInterval(() => {
      analyser.getByteTimeDomainData(meterSamples);
      let peak = 0;
      for (let i = 0; i < meterSamples.length; i++) {
        const v = Math.abs((meterSamples[i] ?? 128) - 128) / 128;
        if (v > peak) peak = v;
      }
      setLevel(peak);
    }, 80);

    const chunks: Float32Array[] = [];
    const processor = ctx.createScriptProcessor(4096, 1, 1);
    processor.onaudioprocess = (event) => {
      chunks.push(new Float32Array(event.inputBuffer.getChannelData(0)));
    };
    source.connect(processor);
    const mute = ctx.createGain();
    mute.gain.value = 0;
    processor.connect(mute);
    mute.connect(ctx.destination);

    setStartedAt(Date.now());
    setStatus("listening");

    finishRef.current = (send) => {
      window.clearInterval(meter);
      processor.disconnect();
      source.disconnect();
      mute.disconnect();
      stream.getTracks().forEach((track) => track.stop());
      void ctx.close();
      setLevel(0);

      if (!send) {
        setStatus("idle");
        setStartedAt(undefined);
        return;
      }

      setStatus("transcribing");
      void (async () => {
        try {
          const pcm = downsample(mergeFloat32(chunks), sampleRate, TARGET_RATE);
          if (pcm.length < TARGET_RATE * MIN_SECONDS) {
            setStatus("error");
            return;
          }
          const payload = pcm.buffer.slice(
            pcm.byteOffset,
            pcm.byteOffset + pcm.byteLength,
          );
          const res = await fetch(`/api/transcribe?lang=${language}`, {
            method: "POST",
            body: payload as BodyInit,
            headers: { "Content-Type": "application/octet-stream" },
          });
          if (!res.ok) throw new Error("transcribe failed");
          const data = (await res.json()) as { text?: string };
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
      })();
    };
  }, [language]);

  const stop = useCallback(() => {
    finishRef.current(true);
  }, []);

  const cancel = useCallback(() => {
    finishRef.current(false);
  }, []);

  return { status, level, startedAt, start, stop, cancel };
}
