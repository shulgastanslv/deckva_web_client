// From the repo root, with the local /capture scene enabled (see scripts/landing.md).
import { createRequire } from "node:module";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { resolve } from "node:path";
import sharp from "sharp";

const kit = resolve(".next/landing-kit");
const requireKit = createRequire(`${kit}/package.json`);
const { chromium } = requireKit("playwright-core");
const ffmpeg = process.env.FFMPEG_PATH || requireKit.resolve("@ffmpeg-installer/win32-x64/ffmpeg.exe");
const dir = "public/landing/studio";
const origin = "http://127.0.0.1:4176";
let browser;
const viewport = { width: 1280, height: 720 };
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const button = (page, name) => page.getByRole("button", { name, exact: true }).first();

async function open(scene, size = viewport, scale = 1) {
  browser ??= await chromium.launch({ channel: process.env.CAPTURE_BROWSER || "msedge" });
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: scale, locale: "ru-RU" });
  page.setDefaultTimeout(12000);
  page.on("pageerror", (error) => console.warn(error.message.slice(0, 200)));
  await page.route("**/*", (route) => {
    const req = route.request();
    return new URL(req.url()).origin === origin && req.method() === "GET"
      ? route.continue() : route.abort();
  });
  await page.addInitScript(() => localStorage.setItem("theme", "light"));
  const response = await page.goto(`${origin}/capture?scene=${scene}`, {
    timeout: 120000, waitUntil: "domcontentloaded",
  });
  if (!response.ok()) throw new Error(`Capture ${scene}: ${response.status()}`);
  // Wait for the client-only cover, not the server-rendered textarea.
  await page.locator(scene === "home" ? 'img[src^="/brand-kit/carousels/deck-"]' : '[data-ready="true"]').first().waitFor({ timeout: 60000 });
  await page.addStyleTag({ content: "nextjs-portal {display:none!important} *{caret-color:transparent!important}" });
  await page.evaluate(() => document.fonts.ready);
  await pause(1100);
  return page;
}

async function still(page, name, clip) {
  const image = await page.screenshot({ clip, animations: "disabled" });
  const info = await sharp(image).webp({ quality: 92 }).toFile(`${dir}/${name}.webp`);
  console.log(name, info.width, info.height);
}

async function home() {
  const page = await open("home", { width: 1440, height: 960 }, 1.5);
  const field = page.locator("textarea").first();
  const tools = page.getByRole("region", { name: "Инструменты" });
  await field.fill("Собери карусель про сёрфинг: четыре кадра, океан и крупная типографика.");
  await pause(350);
  await still(page, "home");
  const composer = field.locator("../..");
  async function inputShot(name) {
    await composer.locator("kbd").waitFor({ state: "hidden" });
    const { x, y, width, height } = await composer.boundingBox();
    await still(page, name, { x: x - 16, y: y - 12, width: width + 32, height: height + 24 });
  }
  await inputShot("prompt");
  for (const [mode, label, text] of [
    ["carousel", "Карусель", "Четыре слайда про сёрфинг. Передай настроение утра на побережье."],
    ["image", "Изображение", "Натюрморт с зелёной грушей на лимонном фоне. Жёсткий боковой свет, крупный план."],
    ["video", "Видео", "Медленно приблизь камеру к скульптуре. Пусть тень плавно скользит по синей стене."],
  ]) {
    await tools.getByRole("button", { name: label, exact: true }).click();
    await pause(600);
    await field.fill(text);
    await page.mouse.move(10, 10);
    await pause(400);
    await button(page, "Сбросить команду").waitFor();
    await inputShot(mode);
  }
  await page.close();
}

async function gallery() {
  // Five masonry columns give the ten covers two complete rows.
  const page = await open("home", { width: 1200, height: 960 }, 1.5);
  const tabs = page.getByRole("tablist", { name: "Публичные работы" });
  const covers = page.locator('img[src^="/landing/carousels/"]');
  await covers.nth(9).waitFor();
  await covers.evaluateAll(async (images) => {
    await Promise.all(images.map((img) => img.decode()));
    // Cached covers can finish loading before the masonry columns settle.
    for (const img of images) {
      if (img.classList.contains("opacity-0")) img.dispatchEvent(new Event("load"));
    }
  });
  await tabs.evaluate((el) => el.scrollIntoView({ block: "start" }));
  await page.waitForFunction(() => {
    const covers = [...document.querySelectorAll('img[src^="/landing/carousels/"]')];
    return covers.length >= 10 && covers.every((img) => img.naturalWidth && getComputedStyle(img).opacity === "1");
  });
  await pause(900);
  const feed = await tabs.boundingBox();
  const grid = await page.getByRole("tabpanel").boundingBox();
  await still(page, "gallery", {
    x: grid.x, y: feed.y, width: grid.width, height: grid.y + grid.height - feed.y,
  });
  await page.close();
}

// Capture the real toolbar and cursor at each step. Duplicate still frames for
// reading time so slow machines don't add extra pauses to the final edit.
async function film(name, page, action) {
  const encoder = spawn(ffmpeg, [
    "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", "20", "-i", "-",
    "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-movflags", "+faststart",
    `${kit}/${name}.mp4`,
  ], { stdio: ["pipe", "ignore", "inherit"] });
  const finished = once(encoder, "close");
  async function frame(count = 1) {
    const png = await page.screenshot();
    for (let i = 0; i < count; i++) {
      if (!encoder.stdin.write(png)) await once(encoder.stdin, "drain");
    }
  }
  let x = 935, y = 470;
  const cursor = await page.evaluateHandle(() => {
    const el = document.createElement("div");
    el.style.cssText = "position:fixed;pointer-events:none;z-index:2147483647;width:21px;height:26px;display:none;filter:drop-shadow(0 2px 3px #0004)";
    el.innerHTML = '<svg viewBox="0 0 21 26"><path d="M2 2L19 15L11 16L7 24Z" stroke="white" stroke-width="2" stroke-linejoin="round" fill="#151515"/></svg>';
    document.body.append(el);
    return el;
  });
  async function point(target, click = true) {
    await target.waitFor();
    const box = await target.boundingBox();
    const dx = box.x + box.width / 2 - x, dy = box.y + box.height / 2 - y;
    for (let i = 1; i <= 13; i++) {
      const t = (1 - Math.cos(Math.PI * i / 13)) / 2;
      const pos = [x + dx * t, y + dy * t];
      await cursor.evaluate((el, [a, b]) => {
        Object.assign(el.style, { display: "block", left: `${a}px`, top: `${b}px` });
      }, pos);
      await page.mouse.move(...pos);
      await frame();
    }
    x += dx;
    y += dy;
    await frame(4);
    if (click) {
      await page.mouse.down();
      await frame(2);
      await page.mouse.up();
    }
  }
  try {
    await frame(16);
    await action(point, frame);
    await cursor.evaluate((el) => el.remove());
    await page.mouse.move(5, 5);
    await pause(350);
    await frame(38);
  } finally {
    encoder.stdin.end();
    const [code] = await finished;
    if (code) throw new Error(`Encoding failed: ${name}`);
  }
  console.log("MP4", name);
}

async function photos() {
  for (const [name, label] of [["remove-bg", "Убрать фон"], ["upscale", "Upscale"]]) {
    const page = await open(name);
    await still(page, name);
    await film(name, page, async (point, frame) => {
      const tool = button(page, label);
      await point(tool);
      for (let i = 0; i < 16; i++) await frame();
      await page.locator("[data-sonner-toast][data-type=success]").first().waitFor();
      await frame(12);
    });
    await page.close();
  }
}

async function effects() {
  const page = await open("effects");
  const more = button(page, "Ещё");
  await still(page, "effects");
  await film("effects", page, async (point, frame) => {
    await point(more);
    await point(page.getByText("Эффекты", { exact: true }), false);
    await pause(400);
    await point(button(page, "Ч/б"));
    await frame(18);
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
  });
  await page.reload();
  await page.addStyleTag({ content: "nextjs-portal {display:none!important}" });
  await more.click();
  await page.getByText("Обрезать", { exact: true }).click();
  await button(page, "Instagram").click();
  await button(page, "4:5").click();
  await page.mouse.move(5, 5);
  await pause(400);
  await still(page, "crop", { x: 350, y: 20, width: 580, height: 680 });
  await page.close();
}

async function editor() {
  const mobile = await open("mobile", { width: 400, height: 874 }, 2);
  await still(mobile, "mobile");
  await mobile.close();
  const page = await open("editor");
  await still(page, "editor");
  await film("export", page, async (point, frame) => {
    await point(button(page, "Экспорт"));
    await pause(450);
    await frame(16);
    await point(button(page, "ZIP"));
  });
  await still(page, "export", { x: 320, y: 140, width: 640, height: 440 });
  await page.close();
}

async function publish() {
  const clips = ["remove-bg", "upscale", "effects", "export"];
  await writeFile(`${kit}/clips.txt`, clips.map((name) => `file '${name}.mp4'`).join("\n"));
  execFileSync(ffmpeg, ["-loglevel", "error", "-y", "-f", "concat", "-i", `${kit}/clips.txt`,
    "-c", "copy", "-movflags", "+faststart", `${dir}/showcase.mp4`]);
  for (const name of clips.slice(0, 3)) await copyFile(`${kit}/${name}.mp4`, `${dir}/${name}.mp4`);
}

try {
  await mkdir(dir, { recursive: true });
  const jobs = { home, gallery, editor, photos, effects, publish };
  for (const [name, job] of Object.entries(jobs)) {
    if (!process.argv[2] || process.argv.slice(2).includes(name)) await job();
  }
} finally {
  await browser?.close();
}
