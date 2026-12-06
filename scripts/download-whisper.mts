import path from "path";
import { env, pipeline } from "@huggingface/transformers";
import { WHISPER_MODEL } from "../lib/voice/whisper";

const cacheDir = path.join(process.cwd(), "models");
env.cacheDir = cacheDir;
env.allowRemoteModels = true;

const transcriber = await pipeline("automatic-speech-recognition", WHISPER_MODEL, {
  dtype: "q8",
  device: "cpu",
  cache_dir: cacheDir,
  local_files_only: false,
});
console.log(`Whisper ready: ${WHISPER_MODEL}`);
await transcriber.dispose();
