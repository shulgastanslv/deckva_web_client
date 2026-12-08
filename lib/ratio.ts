export function toAspectRatio(value: unknown, fallback = 4 / 5): number {
    if (typeof value === "number" && Number.isFinite(value) && value > 0) {
        return value;
    }
    if (typeof value === "string") {
        // "16:9" | "16/9"
        const m = value.trim().match(/^(\d+(?:\.\d+)?)\s*[:/]\s*(\d+(?:\.\d+)?)$/);
        if (m) {
            const w = Number(m[1]);
            const h = Number(m[2]);
            if (w > 0 && h > 0) return w / h;
        }
        const n = Number(value);
        if (Number.isFinite(n) && n > 0) return n;
    }
    return fallback;
}