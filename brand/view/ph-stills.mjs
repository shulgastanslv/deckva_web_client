import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(root, "renders", "product-hunt");
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9346;
const profile = path.join(tmpdir(), "deckva-ph-stills");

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

async function still(send, file, width, height) {
  const url = `file:///${path.join(root, "html", file).replaceAll("\\", "/")}?render=1`;
  const { targetId } = await send("Target.createTarget", { url });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  await send(
    "Emulation.setDeviceMetricsOverride",
    { width, height, deviceScaleFactor: 2, mobile: false },
    sessionId,
  );
  await sleep(700);
  await send(
    "Runtime.evaluate",
    {
      expression:
        "Promise.all([...document.images].map((img) => img.decode().catch(() => {}))).then(() => document.fonts.ready)",
      awaitPromise: true,
    },
    sessionId,
  );
  const shot = await send("Page.captureScreenshot", { format: "png" }, sessionId);
  await send("Target.closeTarget", { targetId });
  return Buffer.from(shot.data, "base64");
}

const jobs = [
  ["01-hero.png", "ph-01-hero.html", 1270, 760],
  ["02-prompt.png", "ph-02-prompt.html", 1270, 760],
  ["03-sequence.png", "ph-03-sequence.html", 1270, 760],
  ["04-range.png", "ph-04-range.html", 1270, 760],
  ["05-edit.png", "ph-05-edit.html", 1270, 760],
  ["logo-240.png", "ph-logo.html", 240, 240],
];

const { proc, send, ws } = await connect();
try {
  mkdirSync(outDir, { recursive: true });
  for (const [name, file, width, height] of jobs) {
    const buf = await still(send, file, width, height);
    writeFileSync(path.join(outDir, name), buf);
    console.log(`wrote ${name}`);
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
