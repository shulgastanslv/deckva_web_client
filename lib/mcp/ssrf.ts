import { lookup } from "dns/promises";
import { isIP } from "net";

const BLOCKED_HOSTS = new Set([
  "localhost",
  "metadata.google.internal",
  "metadata",
]);

function ipv4ToInt(ip: string): number {
  return ip.split(".").reduce((acc, part) => (acc << 8) + Number(part), 0) >>> 0;
}

function isPrivateAddress(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) {
    const n = ipv4ToInt(ip);
    const ranges: Array<[number, number]> = [
      [ipv4ToInt("0.0.0.0"), ipv4ToInt("0.255.255.255")],
      [ipv4ToInt("10.0.0.0"), ipv4ToInt("10.255.255.255")],
      [ipv4ToInt("127.0.0.0"), ipv4ToInt("127.255.255.255")],
      [ipv4ToInt("169.254.0.0"), ipv4ToInt("169.254.255.255")],
      [ipv4ToInt("172.16.0.0"), ipv4ToInt("172.31.255.255")],
      [ipv4ToInt("192.168.0.0"), ipv4ToInt("192.168.255.255")],
      [ipv4ToInt("100.64.0.0"), ipv4ToInt("100.127.255.255")],
    ];
    return ranges.some(([from, to]) => n >= from && n <= to);
  }
  if (version === 6) {
    const lower = ip.toLowerCase();
    return (
      lower === "::1" ||
      lower.startsWith("fc") ||
      lower.startsWith("fd") ||
      lower.startsWith("fe80") ||
      lower.startsWith("::ffff:127.") ||
      lower.startsWith("::ffff:10.") ||
      lower.startsWith("::ffff:192.168.")
    );
  }
  return true;
}

/** Allow only public HTTPS MCP endpoints. Local HTTP is allowed outside production. */
export async function assertSafeMcpUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Invalid MCP URL");
  }

  const localDev =
    process.env.NODE_ENV !== "production" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1");

  if (url.protocol !== "https:" && !(localDev && url.protocol === "http:")) {
    throw new Error("MCP URL must use HTTPS");
  }
  if (url.username || url.password) {
    throw new Error("MCP URL must not include credentials");
  }
  if (!localDev && BLOCKED_HOSTS.has(url.hostname.toLowerCase())) {
    throw new Error("MCP host is not allowed");
  }
  if (localDev) return url;

  if (isIP(url.hostname)) {
    if (isPrivateAddress(url.hostname)) {
      throw new Error("MCP host is not allowed");
    }
    return url;
  }

  const records = await lookup(url.hostname, { all: true });
  if (records.length === 0 || records.some((row) => isPrivateAddress(row.address))) {
    throw new Error("MCP host is not allowed");
  }
  return url;
}
