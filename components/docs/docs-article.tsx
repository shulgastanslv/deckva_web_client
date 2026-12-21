import Image from "next/image";

import type { DocBlock, DocSlug } from "@/lib/docs/types";
import {
  isMcpClientId,
  McpClientLogo,
  McpClientLogoRow,
} from "@/components/mcp/mcp-client-logo";
import { landSerif } from "@/components/landing/landing-shell";
import { cn } from "@/lib/utils";

export function DocsArticle({
  slug,
  title,
  description,
  blocks,
  noteLabel,
}: {
  slug: DocSlug;
  title: string;
  description: string;
  blocks: DocBlock[];
  noteLabel: string;
}) {
  return (
    <article className="min-w-0">
      <header className="flex flex-col gap-4 sm:flex-row-reverse sm:items-center sm:justify-between sm:gap-6">
        <Image
          src={`/brand-kit/docs/${slug}.svg`}
          alt=""
          width={112}
          height={112}
          unoptimized
          className="size-16 shrink-0 sm:size-28"
        />
        <div className="min-w-0">
          <h1
            className={cn(
              landSerif,
              "text-[2rem] leading-[1.12] tracking-tight text-foreground sm:text-[2.35rem]",
            )}
          >
            {title}
          </h1>
          <p className="mt-3 max-w-[42rem] text-[15px] leading-relaxed text-muted-foreground">
            {description}
          </p>
          {slug === "mcp" ? <McpClientLogoRow className="mt-5" /> : null}
        </div>
      </header>
      <div className="mt-10 space-y-5">
        {blocks.map((block, index) => (
          <DocBlockView
            key={`${block.type}-${index}`}
            block={block}
            noteLabel={noteLabel}
          />
        ))}
      </div>
    </article>
  );
}

function DocBlockView({
  block,
  noteLabel,
}: {
  block: DocBlock;
  noteLabel: string;
}) {
  if (block.type === "h2") {
    return (
      <h2
        id={block.id}
        className="scroll-mt-24 pt-6 text-[1.2rem] font-medium tracking-tight text-foreground"
      >
        <a href={`#${block.id}`} className="group inline-flex items-center gap-2">
          <span className="text-muted-foreground/0 transition-colors group-hover:text-muted-foreground">
            #
          </span>
          {isMcpClientId(block.id) ? <McpClientLogo id={block.id} /> : null}
          {block.text}
        </a>
      </h2>
    );
  }

  if (block.type === "p") {
    return (
      <p className="max-w-[42rem] text-[15px] leading-[1.7] text-foreground/80">
        {block.text}
      </p>
    );
  }

  if (block.type === "ul") {
    return (
      <ul className="max-w-[42rem] space-y-2 pl-5 text-[15px] leading-[1.7] text-foreground/80">
        {block.items.map((item) => (
          <li key={item} className="list-disc">
            {item}
          </li>
        ))}
      </ul>
    );
  }

  if (block.type === "pre") {
    return (
      <pre className="max-w-[42rem] overflow-x-auto rounded-md bg-muted/40 px-4 py-3 text-[13px] leading-relaxed text-foreground">
        <code>{block.text}</code>
      </pre>
    );
  }

  if (block.type === "note") {
    return (
      <aside className="max-w-[42rem] rounded-md bg-muted/40 px-4 py-3.5">
        <p className="text-[11px] font-normal tracking-[0.12em] text-muted-foreground uppercase">
          {noteLabel}
        </p>
        <p className="mt-1.5 text-[14px] leading-relaxed text-foreground/80">
          {block.text}
        </p>
      </aside>
    );
  }

  return (
    <div className="max-w-[42rem] overflow-hidden rounded-md bg-muted/30">
      <table className="w-full text-left text-[13px]">
        <thead>
          <tr className="text-muted-foreground">
            {block.headers.map((header) => (
              <th key={header} className="px-3.5 py-2.5 font-normal">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row[0]} className="text-foreground/85">
              <td className="px-3.5 py-2.5 font-normal whitespace-nowrap">
                <kbd className="rounded-md bg-background px-1.5 py-0.5 text-[12px] text-foreground">
                  {row[0]}
                </kbd>
              </td>
              <td className="px-3.5 py-2.5">{row[1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
