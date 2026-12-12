import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(root, "renders");
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9345;
const profile = path.join(tmpdir(), "deckva-brand-stills");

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

async function still(send, file, width, height, seek = 0) {
  const url = `file:///${path.join(root, "html", file).replaceAll("\\", "/")}?render=1&t=${seek}`;
  const { targetId } = await send("Target.createTarget", { url });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  await send(
    "Emulation.setDeviceMetricsOverride",
    { width, height, deviceScaleFactor: 1, mobile: false },
    sessionId,
  );
  await sleep(500);
  await send(
    "Runtime.evaluate",
    {
      expression:
        "Promise.all([...document.images].map((img) => img.decode().catch(() => {}))).then(() => document.fonts.ready)",
      awaitPromise: true,
    },
    sessionId,
  );
  if (seek > 0) {
    await send(
      "Runtime.evaluate",
      { expression: `typeof window.__deckvaSeek === "function" && window.__deckvaSeek(${seek})`, awaitPromise: true },
      sessionId,
    );
    await sleep(80);
  }
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 95 }, sessionId);
  await send("Target.closeTarget", { targetId });
  return Buffer.from(shot.data, "base64");
}

const jobs = [
  ["cards", "cards.html", 1920, 1080, 0],
  ["reel", "reel.html", 1920, 1080, 0],
  ["stack", "stack.html", 1920, 1080, 0],
  ["ring", "ring.html", 1920, 1080, 1.2],
  ["social", "social.html", 1920, 960, 0],
  ["promo", "promo.html", 1920, 1080, 12],
];

const { proc, send, ws } = await connect();
try {
  mkdirSync(outDir, { recursive: true });
  const only = process.argv[2];
  const seekOverride = process.argv[3];
  for (const [name, file, width, height, seek] of jobs) {
    if (only && only !== name) continue;
    const t = seekOverride != null ? Number(seekOverride) : seek;
    const buf = await still(send, file, width, height, t);
    const fileName = seekOverride != null ? `${name}-${String(t).replace(".", "_")}.jpg` : `${name}.jpg`;
    writeFileSync(path.join(outDir, fileName), buf);
    console.log(`wrote ${fileName}`);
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
