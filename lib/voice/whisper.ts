import path from "path";
import { env, pipeline, type AutomaticSpeechRecognitionPipeline } from "@huggingface/transformers";

/** Multilingual Whisper, quantized. Weights live in /models after `npm run download:whisper`. */
export const WHISPER_MODEL = "Xenova/whisper-small";

const cacheDir = path.join(process.cwd(), "models");
env.cacheDir = cacheDir;
env.allowLocalModels = true;
env.allowRemoteModels = true;

let loading: Promise<AutomaticSpeechRecognitionPipeline> | null = null;

export function getTranscriber() {
  loading ??= pipeline("automatic-speech-recognition", WHISPER_MODEL, {
    dtype: "q8",
    device: "cpu",
    cache_dir: cacheDir,
    local_files_only: true,
  }).catch((error: unknown) => {
    loading = null;
    throw error;
  });
  return loading;
}

let chain: Promise<unknown> = Promise.resolve();

export function transcribeLocal(audio: Float32Array, language: string) {
  const run = chain.then(async () => {
    const transcriber = await getTranscriber();
    return transcriber(audio, {
      language,
      task: "transcribe",
      return_timestamps: false,
    });
  });
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}
