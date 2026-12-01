import { cn } from "@/lib/utils";

export function StudioProjectThumb({
  project,
  className,
}: {
  project: {
    id: string;
    title: string;
    previewUrl?: string | null;
    thumbnail?: string | null;
  };
  className?: string;
}) {
  const src = project.previewUrl || project.thumbnail || null;

  return (
    <span
      className={cn(
        "relative flex size-8 shrink-0 overflow-hidden rounded-md bg-muted",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="size-full object-cover"
          draggable={false}
        />
      ) : (
        <span className="flex size-full items-center justify-center text-[10px] font-semibold text-muted-foreground">
          {(project.title || "U").slice(0, 1).toUpperCase()}
        </span>
      )}
    </span>
  );
}
