const DATA_URL =
  /^data:(image\/(?:png|jpe?g|webp|gif))(?:;[^;,]+)*;base64,([a-z0-9+/=\s]+)$/i;

export type ParsedImage = {
  mimeType: string;
  bytes: Buffer;
  dataUrl: string;
  width: number | null;
  height: number | null;
};

function readU32(buf: Buffer, offset: number) {
  return buf.readUInt32BE(offset);
}

function pngSize(buf: Buffer) {
  if (buf.length < 24 || buf.toString("ascii", 1, 4) !== "PNG") return null;
  return { width: readU32(buf, 16), height: readU32(buf, 20) };
}

function gifSize(buf: Buffer) {
  if (buf.length < 10 || buf.toString("ascii", 0, 3) !== "GIF") return null;
  return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
}

function jpegSize(buf: Buffer) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) break;
    const marker = buf[offset + 1]!;
    const size = buf.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
    }
    offset += 2 + size;
  }
  return null;
}

function webpSize(buf: Buffer) {
  if (buf.length < 30 || buf.toString("ascii", 0, 4) !== "RIFF") return null;
  if (buf.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8X" && buf.length >= 30) {
    const width = 1 + buf.readUIntLE(24, 3);
    const height = 1 + buf.readUIntLE(27, 3);
    return { width, height };
  }
  if (chunk === "VP8 " && buf.length >= 30) {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    };
  }
  return null;
}

export function imageSize(buf: Buffer) {
  return pngSize(buf) ?? jpegSize(buf) ?? gifSize(buf) ?? webpSize(buf);
}

export function parseImageDataUrl(dataUrl: string): ParsedImage {
  const match = DATA_URL.exec(dataUrl.trim());
  if (!match) throw new Error("Invalid image");
  const mimeType = match[1]!.toLowerCase().replace("image/jpg", "image/jpeg");
  const bytes = Buffer.from(match[2]!.replace(/\s/g, ""), "base64");
  if (bytes.length < 24 || bytes.length > 8 * 1024 * 1024) {
    throw new Error("Image is too large");
  }
  const size = imageSize(bytes);
  return {
    mimeType,
    bytes,
    dataUrl: `data:${mimeType};base64,${bytes.toString("base64")}`,
    width: size?.width ?? null,
    height: size?.height ?? null,
  };
}

export async function fileToDataUrl(file: File): Promise<{ name: string; dataUrl: string }> {
  const mime = file.type.toLowerCase();
  if (!/^image\/(png|jpe?g|webp|gif)$/.test(mime)) {
    throw new Error("Only PNG, JPEG, WebP, and GIF are supported");
  }
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > 8 * 1024 * 1024) throw new Error("Image is too large");
  return {
    name: file.name || "image",
    dataUrl: `data:${mime === "image/jpg" ? "image/jpeg" : mime};base64,${buf.toString("base64")}`,
  };
}
