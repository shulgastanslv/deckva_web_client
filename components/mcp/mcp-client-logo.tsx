import { SiClaude, SiCursor, SiVercel } from "react-icons/si";

import { MoreIcon } from "@/components/icons/more";
import { cn } from "@/lib/utils";

export const MCP_CLIENT_IDS = [
  "claude",
  "chatgpt",
  "cursor",
  "codex",
  "v0",
  "other",
] as const;

export type McpClientId = (typeof MCP_CLIENT_IDS)[number];

export function isMcpClientId(value: string): value is McpClientId {
  return (MCP_CLIENT_IDS as readonly string[]).includes(value);
}

function OpenAiMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z"
      />
    </svg>
  );
}

export function McpClientLogo({
  id,
  className,
}: {
  id: McpClientId;
  className?: string;
}) {
  const box = cn("size-5 shrink-0", className);

  if (id === "claude") {
    return <SiClaude className={cn(box, "text-[#D97757]")} aria-hidden />;
  }
  if (id === "chatgpt" || id === "codex") {
    return <OpenAiMark className={box} />;
  }
  if (id === "cursor") {
    return <SiCursor className={box} aria-hidden />;
  }
  if (id === "v0") {
    return <SiVercel className={box} aria-hidden />;
  }
  return <MoreIcon className={cn(box, "stroke-[1.5]")} />;
}

const CLIENT_LABEL: Record<McpClientId, string> = {
  claude: "Claude",
  chatgpt: "ChatGPT",
  cursor: "Cursor",
  codex: "Codex",
  v0: "v0",
  other: "MCP",
};

export function McpClientLogoRow({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {MCP_CLIENT_IDS.map((id) => (
        <li
          key={id}
          className="inline-flex size-10 items-center justify-center rounded-md bg-muted/40 text-foreground"
          title={CLIENT_LABEL[id]}
        >
          <McpClientLogo id={id} />
        </li>
      ))}
    </ul>
  );
}
