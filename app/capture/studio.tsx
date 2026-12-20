"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionContext } from "next-auth/react";
import type { PublicFeedItem } from "@/actions/public-feed";
import { Header } from "@/components/infinity/header";
import { InfinityBottomToolbar } from "@/components/infinity/bottom-toolbar";
import { InfinityCanvasView } from "@/components/infinity/canvas-view";
import { InfinityContextToolbar } from "@/components/infinity/context-toolbar";
import { ImageBar } from "@/components/infinity/context-toolbar/image-bar";
import { InfinityZoomChrome } from "@/components/infinity/zoom-chrome";
import { StudioHome } from "@/components/studio/studio-home";
import { StudioShell } from "@/components/studio/studio-shell";
import { InfinityCanvasProvider, useInfinityManager } from "@/context/infinity-canvas";
import { queryKeys } from "@/lib/keys";
import { landingCarousels } from "@/lib/landing-carousels";
import { useInfinityStore } from "@/store/useInfinityStore";

// A render fixture, never a NextAuth login or a database user.
const profile = {
  user: { id: "demo", name: "Саша", email: "studio@example.invalid", role: "ADMIN" },
  expires: "2099-01-01T00:00:00Z",
} as const;

function createCaptureCache() {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false, refetchOnMount: false } },
  });
  for (const key of [
    queryKeys.styles.ai(), queryKeys.styles.personal(), queryKeys.brandKits.list(),
    queryKeys.assets.list({ take: 24 }), queryKeys.canvases.list("active", 8),
  ]) client.setQueryData(key, []);
  const items = landingCarousels.map(({ id, title, cover, slides }): PublicFeedItem => ({
    id, title, kind: "canvas", layout: "carousel",
    description: null, previewSrc: cover,
    itemPreviewSrcs: slides, itemCount: slides.length, width: 1080, height: 1350,
    authorId: "deckva", authorName: "Deckva", authorImage: null, createdAt: "2026-09-01",
  }));
  client.setQueryData(queryKeys.publicFeed.infinite({ take: 24 }), {
    pages: [{ items, nextCursor: null }], pageParams: [undefined],
  });
  return client;
}

type Scene = { scene: string; source?: string; result?: string };

function CaptureCanvas({ scene, source, result }: Scene) {
  const manager = useInfinityManager();
  const [ready, setReady] = useState(false);
  const selection = useInfinityStore((s) => s.selectionKind);

  useEffect(() => {
    if (!manager) return;
    let cancelled = false;
    const draw = async () => {
      await document.fonts.ready;
      await new Promise(requestAnimationFrame);
      if (cancelled) return;
      if (source || scene === "effects") {
        useInfinityStore.setState({ canvasTitle: "Визуальный дневник" });
        await manager.addImageFromUrl(source ?? "/blog/red-passage.webp");
        if (cancelled) return;
        manager.zoomToFit(126);
      } else {
        const collection = landingCarousels[5];
        useInfinityStore.setState({ canvasTitle: collection.title });
        const frames = [];
        for (const [i, slide] of collection.slides.entries()) {
          if (scene === "mobile" && i > 0) break;
          manager.addFrame(i * 1130, 0);
          const frame = manager.getActiveObjects()[0];
          frames.push(frame);
          await manager.setFrameBackgroundImage(frame, slide);
          if (cancelled) return;
        }
        manager.zoomToFit(scene === "mobile" ? 22 : 90);
        if (scene === "mobile") manager.clearSelection();
        else manager.selectObject(frames[1]);
      }
      setReady(true);
    };
    void draw();
    return () => { cancelled = true; };
  }, [manager, scene, source]);

  // Replay only the matching, preprocessed public photo. No upstream access from this page.
  const replay = async (tool: string) => {
    if (tool !== scene || !result) return { success: false as const, error: "No demo result" };
    await new Promise((resolve) => window.setTimeout(resolve, 950));
    return { success: true as const, dataUrl: result };
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-background" data-ready={ready}>
      <Header onToggleChat={() => {}} />
      <InfinityCanvasView />
      {result && selection === "image" ? (
        <ImageBar removeBackground={() => replay("remove-bg")} upscale={() => replay("upscale")} />
      ) : <InfinityContextToolbar />}
      <InfinityBottomToolbar />
      <InfinityZoomChrome />
    </div>
  );
}

export function CaptureStudio(props: Scene) {
  const [client] = useState(createCaptureCache);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return (
    <SessionContext.Provider value={{ status: "authenticated", data: profile, update: async () => profile }}>
      <QueryClientProvider client={client}>
        <InfinityCanvasProvider>
          {props.scene === "home" ? <StudioShell><StudioHome /></StudioShell> : <CaptureCanvas {...props} />}
        </InfinityCanvasProvider>
      </QueryClientProvider>
    </SessionContext.Provider>
  );
}
