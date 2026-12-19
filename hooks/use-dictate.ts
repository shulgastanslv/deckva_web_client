"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { VoiceStatus } from "@/components/voice-input";

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionResultEventLike = {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
};

function getSpeechRecognition(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const host = window as Window & {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return host.SpeechRecognition ?? host.webkitSpeechRecognition ?? null;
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
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const meterRef = useRef<number | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const cancelledRef = useRef(false);
  const finalTextRef = useRef("");
  const onTextRef = useRef(onText);
  useEffect(() => {
    onTextRef.current = onText;
  }, [onText]);

  const cleanupMeter = () => {
    if (meterRef.current != null) {
      window.clearInterval(meterRef.current);
      meterRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    void audioRef.current?.close();
    audioRef.current = null;
    setLevel(0);
  };

  const stopRecognition = (abort: boolean) => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (!recognition) return;
    recognition.onresult = null;
    recognition.onerror = null;
    recognition.onend = null;
    try {
      if (abort) recognition.abort();
      else recognition.stop();
    } catch {
      /* already stopped */
    }
  };

  const start = useCallback(async () => {
    const Ctor = getSpeechRecognition();
    if (!Ctor) {
      setStatus("error");
      return;
    }

    cancelledRef.current = false;
    finalTextRef.current = "";
    setTranscript("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      audioRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      meterRef.current = window.setInterval(() => {
        analyser.getByteTimeDomainData(samples);
        let peak = 0;
        for (let i = 0; i < samples.length; i++) {
          const v = Math.abs((samples[i] ?? 128) - 128) / 128;
          if (v > peak) peak = v;
        }
        setLevel(peak);
      }, 80);
    } catch {
      setStatus("blocked");
      return;
    }

    const recognition = new Ctor();
    recognition.lang = language === "english" ? "en-US" : "ru-RU";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let interim = "";
      let finals = finalTextRef.current;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const row = event.results[i];
        const piece = row?.[0]?.transcript ?? "";
        if (row?.isFinal) finals = `${finals} ${piece}`.trim();
        else interim = `${interim} ${piece}`.trim();
      }
      finalTextRef.current = finals;
      setTranscript(`${finals} ${interim}`.trim());
    };
    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setStatus("blocked");
      } else if (event.error !== "aborted" && event.error !== "no-speech") {
        setStatus("error");
      }
    };
    recognition.onend = () => {
      cleanupMeter();
      if (cancelledRef.current) {
        setStatus("idle");
        setStartedAt(undefined);
        setTranscript("");
        return;
      }
      const text = finalTextRef.current.trim();
      if (!text) {
        setStatus("error");
        return;
      }
      onTextRef.current(text);
      setStatus("idle");
      setStartedAt(undefined);
      setTranscript("");
    };
    recognitionRef.current = recognition;
    setStartedAt(Date.now());
    setStatus("listening");
    try {
      recognition.start();
    } catch {
      cleanupMeter();
      setStatus("error");
    }
  }, [language]);

  const stop = useCallback(() => {
    cancelledRef.current = false;
    setStatus("transcribing");
    stopRecognition(false);
  }, []);

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    stopRecognition(true);
    cleanupMeter();
    setStatus("idle");
    setStartedAt(undefined);
    setTranscript("");
  }, []);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      stopRecognition(true);
      cleanupMeter();
    };
  }, []);

  return { status, level, startedAt, transcript, start, stop, cancel };
}
