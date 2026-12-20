// node threads-render.mjs [--board]
// Requires @napi-rs/canvas, ffmpeg, Python (fonttools, numpy, scipy).
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { once } from "node:events";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createScene, fps, framesPerBeat, frames } from "./html/threads.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const temp = path.join(tmpdir(), "deckva-threads-render");
mkdirSync(temp, {recursive:true});
const require = createRequire(import.meta.url);
const { createCanvas, loadImage, Path2D, GlobalFonts } = require(
  require.resolve("@napi-rs/canvas", {paths:[root,temp]}),
);
const board = process.argv.includes("--board");
const font = path.join(temp,"Manrope.ttf");
if (!existsSync(font)) {
  const response = await fetch("https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/Manrope%5Bwght%5D.ttf");
  if (!response.ok) throw new Error("Download Manrope: "+response.status);
  writeFileSync(font, Buffer.from(await response.arrayBuffer()));
}
for (const weight of [400,700,800]) {
  const file = path.join(temp,`Manrope-${weight}.ttf`);
  if (!existsSync(file)) {
    execFileSync("python",["-m","fontTools.varLib.instancer",font,`wght=${weight}`,"--update-name-table","--output",file],{stdio:"inherit"});
  }
  if (!GlobalFonts.registerFromPath(file,"Manrope")) throw new Error("Font load failed");
}
const logo = [...readFileSync(path.join(root,"../../components/logo/logo-paths.ts"),"utf8")
  .matchAll(/"(M[^"]+)"/g)].map(m=>m[1]);
if (logo.length!==2) throw new Error("Unexpected mark geometry");
const images = [];
for(let i=1;i<=10;i++) {
  const image = await loadImage(path.join(root,`../../public/landing/examples/${i}.webp`));
  const tile = createCanvas(1200,1500);
  const ctx = tile.getContext("2d");
  ctx.imageSmoothingQuality="high";
  ctx.drawImage(image,0,0,1200,1500);
  images.push(tile);
}
const canvas = createCanvas(1080,1350);
const paint = createScene(canvas.getContext("2d"),images,logo,Path2D);
const poster = path.join(root,"renders","threads.jpg");
const video = path.join(root,"video","threads.mp4");
if (board) {
  const beats=[1.16,2.95,5.42,7.24,8.6,10.5,12.8,14.9,16.78,18.8,19.54,21.8,24.95,26.83,29.7,32.9,34.52,38];
  const sheet = createCanvas(6*228,3*285);
  const c = sheet.getContext("2d");
  c.imageSmoothingQuality="high";
  beats.forEach((b,i)=>{
    paint(b*framesPerBeat/fps);
    c.drawImage(canvas,(i%6)*228,Math.floor(i/6)*285,228,285);
  });
  writeFileSync(path.join(temp,"cuts.jpg"),sheet.toBuffer("image/jpeg",93));
} else {
  const wav = path.join(temp,"score.wav");
  execFileSync("python",[path.join(root,"threads-score.py"),wav],{stdio:"inherit"});
  const bin = path.join(temp,"imageio_ffmpeg","binaries");
  const ffmpeg = process.env.FFMPEG || (existsSync(bin)
    ? path.join(bin,readdirSync(bin).find(f=>f.startsWith("ffmpeg-"))) : "ffmpeg");
  const proc = spawn(ffmpeg, [
    "-y","-hide_banner","-loglevel","error","-f","rawvideo","-pixel_format","rgba",
    "-video_size","1080x1350","-framerate",String(fps),"-i","pipe:0","-i",wav,
    "-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
    "-colorspace","bt709","-color_trc","bt709","-color_primaries","bt709",
    "-c:v","libx264","-preset","fast","-crf","16","-threads","6","-g","120",
    "-af","volume=-3.5dB","-c:a","aac","-b:a","256k","-ar","48000","-movflags","+faststart",
    "-metadata","title=Deckva — Одна тема. Целая карусель.",video,
  ], {stdio:["pipe","ignore","inherit"]});
  const finished = once(proc,"close");
  const shutter = createCanvas(1080,1350);
  const blend = shutter.getContext("2d");
  const fastCuts = [[0,.65],[1.65,2.3],[3.38,4.15],[7.4,8.65],[11.23,12.3],
    [15.4,16.52],[16.85,17.32],[17.85,18.32],[18.85,19.32],[19.7,21.1],
    [23.13,24.5],[27.25,28.56],[31.42,33.16],[34.42,35.73]];
  for(let i=0;i<frames;i++) {
    const beat=i/framesPerBeat;
    const moving=fastCuts.some(([from,to])=>beat>=from && beat<to);
    if (moving) {
      for (let s=0;s<3;s++) {
        paint(Math.max(0,i+(s-1)*.22)/fps);
        blend.globalAlpha=1/(s+1);
        blend.drawImage(canvas,0,0);
      }
    } else paint(i/fps);
    if (i===34) writeFileSync(poster,canvas.toBuffer("image/jpeg",96));
    const pixels = (moving ? shutter : canvas).data();
    if (!proc.stdin.write(Buffer.from(pixels))) await once(proc.stdin,"drain");
    if (i%112===0) console.log(`Bar ${i/112+1}/10`);
  }
  proc.stdin.end();
  if ((await finished)[0]!==0) throw new Error("Encoding failed");
  console.log(video);
}
