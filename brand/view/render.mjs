import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ffmpeg = "C:\\Users\\Stanislav\\AppData\\Local\\CapCut\\Apps\\9.1.0.3879\\ffmpeg.exe";
const port = 9344;
const profile = path.join(tmpdir(), "deckva-brand-view");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cdp(ws) {
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
  });
  return (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const msgId = ++id;
      pending.set(msgId, { resolve, reject });
      const payload = { id: msgId, method, params };
      if (sessionId) payload.sessionId = sessionId;
      ws.send(JSON.stringify(payload));
    });
}

async function connect() {
  rmSync(profile, { recursive: true, force: true });
  const proc = spawn(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--no-first-run",
      "--allow-file-access-from-files",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  let version;
  for (let i = 0; i < 40; i++) {
    try {
      version = await fetch(`http://127.0.0.1:${port}/json/version`).then((res) => res.json());
      break;
    } catch {
      await sleep(150);
    }
  }
  if (!version) throw new Error("Chrome did not open a debugging port");
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  return { proc, send: cdp(ws), ws };
}

async function shoot(send, file, seconds, framesDir, size = { width: 3840, height: 2160 }) {
  const url = `file:///${path.join(root, "html", file).replaceAll("\\", "/")}?render=1`;
  const { targetId } = await send("Target.createTarget", { url });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  await send(
    "Emulation.setDeviceMetricsOverride",
    { width: size.width, height: size.height, deviceScaleFactor: 1, mobile: false },
    sessionId,
  );
  await sleep(400);
  await send(
    "Runtime.evaluate",
    {
      expression:
        "Promise.all([...document.images].map((img) => img.decode().catch(() => {}))).then(() => document.fonts.ready)",
      awaitPromise: true,
    },
    sessionId,
  );

  mkdirSync(framesDir, { recursive: true });
  const fps = 30;
  const count = Math.round(seconds * fps);
  for (let frame = 0; frame < count; frame++) {
    const t = frame / fps;
    await send(
      "Runtime.evaluate",
      { expression: `window.__deckvaSeek(${t})`, awaitPromise: true },
      sessionId,
    );
    const shot = await send(
      "Page.captureScreenshot",
      { format: "jpeg", quality: 95 },
      sessionId,
    );
    writeFileSync(path.join(framesDir, `f${String(frame).padStart(4, "0")}.jpg`), Buffer.from(shot.data, "base64"));
    if (frame % 30 === 0) console.log(`${file} ${frame}/${count}`);
  }
  await send("Target.closeTarget", { targetId });
}

function encode(framesDir, out) {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      ffmpeg,
      [
        "-y",
        "-framerate",
        "30",
        "-i",
        path.join(framesDir, "f%04d.jpg"),
        "-c:v",
        "h264_mf",
        "-b:v",
        "40M",
        "-pix_fmt",
        "yuv420p",
        out,
      ],
      { stdio: "inherit" },
    );
    proc.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`))));
  });
}

const { proc, send, ws } = await connect();
try {
  const only = process.argv[2];
  const jobs = [
    { name: "ring", file: "ring.html", seconds: 8, still: "f0004.jpg" },
    { name: "prompt", file: "prompt.html", seconds: 7.2, still: "f0135.jpg" },
    {
      name: "promo",
      file: "promo.html",
      seconds: 18,
      still: "f0360.jpg",
      video: path.join(root, "video", "promo.mp4"),
      poster: path.join(root, "renders", "promo.jpg"),
      size: { width: 1920, height: 1080 },
    },
  ].filter((job) => !only || job.name === only);
  for (const job of jobs) {
    const frames = path.join(root, `.frames-${job.name}`);
    await shoot(send, job.file, job.seconds, frames, job.size);
    await encode(frames, job.video ?? path.join(root, `${job.name}.mp4`));
    writeFileSync(job.poster ?? path.join(root, `${job.name}.jpg`), readFileSync(path.join(frames, job.still)));
    rmSync(frames, { recursive: true, force: true });
  }
  console.log("done");
} finally {
  ws.close();
  proc.kill();
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    /* Chrome may still hold the profile folder. */
  }
}
