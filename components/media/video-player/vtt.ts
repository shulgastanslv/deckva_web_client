import type { VideoCaption } from "./types";

export function parseVttTime(raw: string): number {
  const parts = raw.trim().replace(",", ".").split(":").map(Number);
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] ?? 0;
}

export function parseVtt(vtt: string): VideoCaption[] {
  const blocks = vtt.replace(/\r\n/g, "\n").split(/\n{2,}/);
  const cues: VideoCaption[] = [];
  for (const block of blocks) {
    const lines = block.trim().split("\n");
    const timeIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeIdx === -1) continue;
    const [startRaw, endRaw] = lines[timeIdx].split("-->");
    const start = parseVttTime(startRaw);
    const end = parseVttTime((endRaw || "").split(/\s+/)[0] || "0");
    const text = lines
      .slice(timeIdx + 1)
      .join(" ")
      .replace(/<[^>]+>/g, "")
      .trim();
    if (text && end > start) cues.push({ start, end, text });
  }
  return cues;
}
