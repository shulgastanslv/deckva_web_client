"use client";

import { GenerationChatComposer } from "@/components/infinity/generation-chat-composer";
import { GenerationChatHeader } from "@/components/infinity/generation-chat-header";
import { GenerationChatThread } from "@/components/infinity/generation-chat-thread";
import { ImageGalleryPreview } from "@/components/export/image-gallery-preview";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useGenerationPanel } from "@/hooks/use-generation-panel";
import { ChatCommandKind } from "@/lib/studio/chat-commands";
import {
  PanelVariant,
  type PanelVariant as PanelVariantT,
} from "@/lib/studio/chat-types";
import { cn } from "@/lib/utils";

export function InfinityGenerationPanel({
  className,
  onClose,
  onMaximize,
  variant = PanelVariant.Sidebar,
  onStudioGenerateComplete,
  onOpenCanvas,
}: {
  className?: string;
  onClose?: () => void;
  /** Expand chat to fullscreen (sidebar → chat page). */
  onMaximize?: () => void;
  variant?: PanelVariantT;
  onStudioGenerateComplete?: () => void;
  onOpenCanvas?: () => void;
}) {
  const panel = useGenerationPanel({ onStudioGenerateComplete });
  const t = panel.t;
  const pageMode = variant === PanelVariant.Fullscreen;
  const commandPlaceholder =
    panel.activeCommand?.kind === ChatCommandKind.Image
      ? t("placeholderImage")
      : panel.activeCommand?.kind === ChatCommandKind.Video
        ? t("placeholderVideo")
        : t("placeholder");

  return (
    <TooltipProvider>
      <aside
        className={cn(
          "relative flex h-full shrink-0 flex-col",
          pageMode ? "w-full border-0 bg-transparent" : "bg-background",
          variant === PanelVariant.Sidebar &&
            "w-[min(100%,24rem)] border-l border-border/40",
          className,
        )}
      >
        {pageMode ? null : (
          <GenerationChatHeader
            chatTitle={panel.chatTitle}
            onNewChat={() => void panel.createNewChat()}
            onClose={onClose}
            onMaximize={onMaximize}
            maximizeLabel={t("maximizeChat")}
            historyOpen={panel.historyOpen}
            onHistoryOpenChange={(open) => {
              panel.setHistoryOpen(open);
              if (!open) {
                panel.setHistoryQuery("");
                panel.setRenamingSessionId(null);
              }
            }}
            historyQuery={panel.historyQuery}
            onHistoryQueryChange={panel.setHistoryQuery}
            filteredSessions={panel.filteredSessions}
            activeSessionId={panel.activeSessionId}
            renamingSessionId={panel.renamingSessionId}
            renameDraft={panel.renameDraft}
            onRenameDraftChange={panel.setRenameDraft}
            onStartRename={(sessionId, title) => {
              panel.setRenameDraft(title);
              panel.setRenamingSessionId(sessionId);
            }}
            onFinishRename={(sessionId, fallback) =>
              void panel.finishRename(sessionId, fallback)
            }
            onCancelRename={() => panel.setRenamingSessionId(null)}
            onSelectSession={(sessionId) => {
              void panel.loadSession(sessionId);
              panel.setHistoryOpen(false);
              panel.setHistoryQuery("");
            }}
            onDeleteSession={(sessionId) => void panel.deleteSession(sessionId)}
            labels={{
              newChat: t("newChat"),
              history: t("history"),
              searchChats: t("searchChats"),
              noChats: t("noChats"),
              title: t("title"),
              chatTitle: t("chatTitle"),
              chatActions: t("chatActions"),
              renameChat: t("renameChat"),
              deleteChat: t("deleteChat"),
              close: t("close"),
            }}
          />
        )}

        <GenerationChatThread
          chatMessages={panel.chatMessages}
          working={panel.working}
          traceStatus={panel.traceStatus}
          traceSteps={panel.traceSteps}
          traceStartedAt={panel.traceStartedAt}
          outputting={panel.outputting}
          awaitingConsent={panel.awaitingConsent}
          answers={panel.answers}
          emptyCommands={panel.emptyCommands}
          activeCommandId={panel.activeCommand?.id ?? null}
          activeStyleName={panel.styleName}
          onPickCommand={panel.pickCommand}
          onOpenAllStyles={() => panel.setStylesOpen(true)}
          onEditMessage={(item) => void panel.editMessage(item)}
          onRemoveMessage={(id, andAfter) => void panel.removeMessage(id, andAfter)}
          onOpenGallery={panel.openGallery}
          onAnswerClarifying={panel.answerClarifying}
          onSkipToConsent={panel.askConsent}
          onConfirmGenerate={panel.confirmGenerate}
          onDismissConsent={panel.dismissConsent}
          canConfirmGenerate={Boolean(panel.activeSessionId)}
          onOpenCanvas={pageMode ? onOpenCanvas : undefined}
          seamless={pageMode}
          labels={{
            thinking: t("thinking"),
            outputting: t("outputting"),
            cancelled: t("cancelled"),
            thoughtThrough: t("thoughtThrough"),
            traceGenerate: t("traceGenerate"),
            editMessage: t("editMessage"),
            deleteMessage: t("deleteMessage"),
            somethingElse: t("somethingElse"),
            agentWillDecide: t("agentWillDecide"),
            consentTitle: t("consentTitle"),
            consentBody: t("consentBody"),
            consentYes: t("consentYes"),
            consentNo: t("consentNo"),
            tryCommands: t.has("tryStyles") ? t("tryStyles") : t("styles"),
            allStyles: t.has("allStyles") ? t("allStyles") : t("styles"),
            openCanvas: t.has("openCanvas") ? t("openCanvas") : t("generate"),
            openCanvasHint: t.has("openCanvasHint")
              ? t("openCanvasHint")
              : t("empty"),
          }}
        />

        <GenerationChatComposer
          slashMenuOpen={panel.slashMenuOpen}
          slashFilter={panel.slashFilter}
          exploreCommands={panel.exploreCommands}
          favoriteCommands={panel.favoriteCommands}
          personalCommands={panel.personalCommands}
          onPickCommand={panel.pickCommand}
          onCreateStyle={panel.startSkillCreator}
          onFavorite={(id) => void panel.toggleFavorite(id)}
          activeCommand={panel.activeCommand}
          onClearCommand={() => panel.setActiveCommand(null)}
          topic={panel.topic}
          onTopicChange={panel.setTopic}
          placeholder={commandPlaceholder}
          placeholderWithSlash={t("placeholderWithSlash")}
          onSubmit={() => void panel.submit()}
          onCancel={panel.cancelWork}
          working={panel.working}
          thinking={panel.thinking}
          onThinkingToggle={() => panel.setThinking((prev) => !prev)}
          stylesOpen={panel.stylesOpen}
          onStylesOpenChange={(open) => {
            panel.setStylesOpen(open);
            if (!open) panel.setStylesQuery("");
          }}
          stylesQuery={panel.stylesQuery}
          onStylesQueryChange={panel.setStylesQuery}
          styleName={panel.styleName}
          selectedStyleLabel={
            panel.activeCommand?.title ??
            (panel.selectedStyle
              ? panel.localizeStyle(panel.selectedStyle.name)
              : null)
          }
          onPickAuto={() => panel.pickStyle(null)}
          compact={pageMode}
          labels={{
            clearCommand: t("clearCommand"),
            styles: t("styles"),
            thinking: t("thinking"),
            thinkingHint: t("thinkingHint"),
            thinkingOn: t("thinkingOn"),
            thinkingOff: t("thinkingOff"),
            cancelGenerate: t("cancelGenerate"),
            generate: t("generate"),
          }}
        />
      </aside>

      <ImageGalleryPreview
        open={panel.galleryOpen}
        onOpenChange={panel.setGalleryOpen}
        urls={panel.galleryUrls}
        initialIndex={panel.galleryIndex}
        title={panel.galleryTitle}
      />
    </TooltipProvider>
  );
}