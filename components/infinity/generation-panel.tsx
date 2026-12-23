"use client";

import { useEffect, useState } from "react";

import { GenerationChatComposer } from "@/components/infinity/generation-chat-composer";
import { GenerationChatHeader } from "@/components/infinity/generation-chat-header";
import { GenerationChatThread } from "@/components/infinity/generation-chat-thread";
import { ImageGalleryPreview } from "@/components/export/image-gallery-preview";
import { TooltipProvider } from "@/components/ui/tooltip";
import { toast } from "sonner";

import { GenerationPanelProvider } from "@/context/generation-panel";
import { useInfinityManager } from "@/context/infinity-canvas";
import { useGenerationPanel } from "@/hooks/use-generation-panel";
import { usePublishBusy, usePublishChat } from "@/hooks/use-publish-chat";
import { useSelectedObject } from "@/hooks/use-selected-object";
import { getOwnCarouselPublishState } from "@/actions/public-feed";
import {
  beginCarouselPublish,
  beginSelectionPublish,
  readSelectionCarouselPublic,
  publishCarouselFrames,
  toggleSelectionPublic,
} from "@/lib/studio/publish-selection";
import { answerPublishChat } from "@/lib/studio/publish-chat-flow";
import { cancelPendingPublish } from "@/lib/studio/pending-publish";
import { requestReplacePhoto } from "@/lib/studio/replace-photo";
import { emitPublicFeed } from "@/store/events";
import { useInfinityStore } from "@/store/useInfinityStore";
import { ChatCommandKind } from "@/lib/studio/chat-commands";
import {
  SelectedObjectActionId,
  selectedObjectActions,
} from "@/lib/studio/selected-object-actions";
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
  const publishChat = usePublishChat();
  const publishBusy = usePublishBusy();
  const t = panel.t;
  const manager = useInfinityManager();
  const selected = useSelectedObject();
  const canvasId = useInfinityStore((s) => s.canvasId);
  const [carouselPublic, setCarouselPublic] = useState(false);
  const [editFocus, setEditFocus] = useState(0);
  useEffect(() => {
    if (!manager) {
      setCarouselPublic(false);
      return;
    }
    let cancelled = false;
    void readSelectionCarouselPublic(manager, canvasId).then((value) => {
      if (!cancelled) setCarouselPublic(value);
    });
    return () => {
      cancelled = true;
    };
  }, [manager, canvasId, selected?.id, selected?.count, selected?.isPublic]);
  const selectedRoleKey = selected?.role
    ? `selectionRole.${selected.role}`
    : null;
  const selectedKindLabel = selected
    ? t.has(`selectionKind.${selected.kind}`)
      ? t(`selectionKind.${selected.kind}`)
      : selected.kind
    : null;
  const selectedLabel = selected
    ? selected.kind === "multi"
      ? selected.frameCount && selected.frameCount === selected.count
        ? t("selectionSlides", { count: selected.frameCount })
        : t("selectionMulti", { count: selected.count })
      : selectedRoleKey && t.has(selectedRoleKey)
        ? t(selectedRoleKey)
        : selectedKindLabel
    : null;
  const selectionActions = selected
    ? selectedObjectActions(selected, { carouselPublic }).map((id) => ({
        id,
        label:
          id === SelectedObjectActionId.MakePublicCarousel && carouselPublic
            ? t("selectionAction.updateCarousel")
            : t(`selectionAction.${id}`),
      }))
    : [];
  const runSelectionAction = (id: SelectedObjectActionId) => {
    if (!manager || publishBusy) return;
    if (id === SelectedObjectActionId.Delete) {
      manager.deleteSelection();
      return;
    }
    if (id === SelectedObjectActionId.ReplaceImage) {
      requestReplacePhoto(selected?.id ?? "");
      return;
    }
    if (
      id === SelectedObjectActionId.MakePublicCarousel ||
      id === SelectedObjectActionId.MakePrivateCarousel
    ) {
      const next = id === SelectedObjectActionId.MakePublicCarousel;
      const canvasId = useInfinityStore.getState().canvasId;
      if (next) {
        if (publishBusy) return;
        void beginCarouselPublish({
          manager,
          canvasId,
          title: useInfinityStore.getState().canvasTitle,
        }).then((result) => {
          if (result.success === false) {
            if (result.error === "busy" || result.error === "cancelled") return;
            toast.error(
              result.error === "selection"
                ? t("markItemsFirst")
                : t("selectionPublicFailed"),
            );
            return;
          }
        });
        return;
      }
      void publishCarouselFrames({
        manager,
        canvasId,
        title: useInfinityStore.getState().canvasTitle,
        makePublic: false,
      }).then(async (result) => {
        if (!result.success) {
          toast.error(t("selectionPublicFailed"));
          return;
        }
        const published = canvasId
          ? await getOwnCarouselPublishState({ canvasId })
          : null;
        useInfinityStore
          .getState()
          .setPublic(Boolean(published?.success && published.work));
        emitPublicFeed();
        toast.message(t("selectionCarouselPrivate"));
      });
      return;
    }
    if (
      id === SelectedObjectActionId.MakePublic ||
      id === SelectedObjectActionId.MakePrivate
    ) {
      if (!selected) return;
      const canvasId = useInfinityStore.getState().canvasId;
      if (id === SelectedObjectActionId.MakePublic) {
        void beginSelectionPublish({
          manager,
          canvasId,
          selected,
          title: selectedLabel ?? selected.name ?? selected.kind,
        }).then((result) => {
          if (result.success === false) {
            if (result.error === "cancelled") return;
            toast.error(
              result.error === "selection"
                ? t("markItemsFirst")
                : result.error === "video-too-long"
                  ? t("videoTooLong")
                  : t("selectionPublicFailed"),
            );
            return;
          }
        });
        return;
      }
      void toggleSelectionPublic({
        manager,
        canvasId,
        selected,
        title: selectedLabel ?? selected.name ?? selected.kind,
        makePublic: false,
      }).then((result) => {
        if (!result.success) {
          toast.error(t("selectionPublicFailed"));
          return;
        }
        emitPublicFeed();
        toast.message(t("selectionMadePrivate"));
      });
      return;
    }
    panel.sendFollowUp(t(`selectionPrompt.${id}`));
  };
  const pageMode = variant === PanelVariant.Fullscreen;
  const commandPlaceholder = selectedLabel
    ? t("placeholderSelected", { name: selectedLabel })
    : panel.activeCommand?.kind === ChatCommandKind.Image
      ? t("placeholderImage")
      : panel.activeCommand?.kind === ChatCommandKind.Video
        ? t("placeholderVideo")
        : t("placeholder");

  return (
    <GenerationPanelProvider value={panel}>
    <TooltipProvider>
      <aside
        className={cn(
          "relative flex h-full shrink-0 flex-col",
          pageMode ? "w-full border-0 bg-transparent" : "bg-background",
          variant === PanelVariant.Sidebar &&
            "w-[min(100%,24rem)] border-r border-border/40",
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
          publishBusy={publishBusy}
          traceStatus={panel.traceStatus}
          traceSteps={panel.traceSteps}
          traceStartedAt={panel.traceStartedAt}
          outputting={panel.outputting}
          awaitingConsent={panel.awaitingConsent}
          answers={panel.answers}
          emptyCommands={panel.emptyCommands}
          activeCommandId={panel.activeCommand?.id ?? null}
          activeStyleName={panel.styleName}
          skillId={panel.activeCommand?.personalId ?? null}
          slidesCount={panel.slidesCount}
          brandHandle={panel.sessionBrand}
          onSkillChange={panel.applyPanelSkill}
          onStyleChange={panel.pickStyle}
          onSlidesChange={panel.updateSlidesPref}
          onBrandChange={panel.updateBrandPref}
          styleFallback={
            panel.styleName
              ? panel.localizeStyle(panel.styleName)
              : t("styleAuto")
          }
          localizeStyle={panel.localizeStyle}
          publishStyles={panel.styles}
          followUps={[
            t("followUpEmotion"),
            t("followUpMinimal"),
            t("followUpLighter"),
          ]}
          onPickCommand={panel.pickCommand}
          onOpenAllStyles={() => panel.setStylesOpen(true)}
          onEditMessage={(item) => {
            if (publishBusy) return;
            void panel.editMessage(item).then(() => {
              setEditFocus((value) => value + 1);
            });
          }}
          onRegenerateMessage={(item) => {
            if (publishBusy) return;
            panel.regenerateMessage(item);
          }}
          onFollowUp={(text) => {
            if (publishBusy) return;
            panel.sendFollowUp(text);
          }}
          onOpenGallery={panel.openGallery}
          onAnswerClarifying={panel.answerClarifying}
          onSkipToConsent={panel.skipClarifying}
          onConfirmGenerate={panel.confirmGenerate}
          onDismissConsent={panel.dismissConsent}
          onSaveAsSkill={() => void panel.saveBriefAsSkill()}
          canConfirmGenerate={Boolean(panel.activeSessionId)}
          onOpenCanvas={(item) => {
            onOpenCanvas?.();
            if (!manager) return;
            const focus = () => {
              const groupId = item.groupId?.trim() || "";
              const frames = manager.getObjects().filter((object) => {
                const id = (object as { infinityGenerationId?: string })
                  .infinityGenerationId;
                return Boolean(groupId) && id === groupId;
              });
              if (frames.length > 0) {
                manager.setActiveObjects(frames);
                manager.zoomToObjects(frames);
                return;
              }
              manager.zoomToFit();
            };
            requestAnimationFrame(() => requestAnimationFrame(focus));
          }}
          seamless={pageMode}
          labels={{
            thinking: t("thinking"),
            outputting: t("outputting"),
            cancelled: t("cancelled"),
            thoughtThrough: t("thoughtThrough"),
            traceGenerate: t("traceGenerate"),
            editMessage: t("editMessage"),
            regenerateMessage: t("regenerateMessage"),
            copyMessage: t("copyMessage"),
            thumbsUp: t("thumbsUp"),
            thumbsDown: t("thumbsDown"),
            somethingElse: t("somethingElse"),
            agentWillDecide: t("agentWillDecide"),
            skipGenerate: t("skipGenerate"),
            consentTitle: t("consentTitle"),
            consentBody: t("consentBody"),
            consentYes: t("consentYes"),
            consentNo: t("consentNo"),
            saveAsSkill: t("saveAsSkill"),
            dataTitle: t("defaultsTitle"),
            dataSkill: t("defaultsSkill"),
            dataSkillNone: t("defaultsSkillNone"),
            dataSlides: t("defaultsSlides"),
            dataBrand: t("defaultsBrand"),
            dataBrandNone: t("defaultsBrandNone"),
            dataBrandPlaceholder: t.has("styleDialogBrandPlaceholder")
              ? t("styleDialogBrandPlaceholder")
              : t("defaultsBrand"),
            askUseStyle: t("askUseStyle"),
            askStyle: t("askStyle"),
            askSlides: t("askSlides"),
            askBrandNeed: t("askBrandNeed"),
            askBrand: t("askBrand"),
            brandNeedYes: t("brandNeedYes"),
            brandNeedNo: t("brandNeedNo"),
            useStyleYes: t("useStyleYes"),
            useStyleAuto: t("useStyleAuto"),
            useStyleKeep: String(t.raw("useStyleKeep")),
            styleAuto: t("styleAuto"),
            tryCommands: t.has("tryStyles") ? t("tryStyles") : t("styles"),
            allStyles: t.has("allStyles") ? t("allStyles") : t("styles"),
            openCanvas: t.has("openCanvas") ? t("openCanvas") : t("generate"),
            resultIntroCarousel: t("resultIntroCarousel"),
            resultIntroImage: t("resultIntroImage"),
            resultIntroVideo: t("resultIntroVideo"),
            resultIntroPresentation: t("resultIntroPresentation"),
            resultIntroAd: t("resultIntroAd"),
            resultIntroReel: t("resultIntroReel"),
            resultIntroText: t("resultIntroText"),
            resultBodyCarousel: t("resultBodyCarousel"),
            resultBodyImage: t("resultBodyImage"),
            resultBodyVideo: t("resultBodyVideo"),
            resultBodyPresentation: t("resultBodyPresentation"),
            resultBodyAd: t("resultBodyAd"),
            resultBodyReel: t("resultBodyReel"),
            resultBodyText: t("resultBodyText"),
            foundImages: t("foundImages"),
            finishedCarousel: t("finishedCarousel"),
            generatingSlide: t("skeletonGenerating"),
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
          placeholder={
            publishChat
              ? t(
                  publishChat.step === "title"
                    ? "publishPlaceholderTitle"
                    : publishChat.step === "description"
                      ? "publishPlaceholderDescription"
                      : "publishPlaceholderDetails",
                )
              : commandPlaceholder
          }
          placeholderWithSlash={t("placeholderWithSlash")}
          publishHint={
            publishChat
              ? t("publishFillHint", {
                  step: t(
                    publishChat.step === "title"
                      ? "publishStepTitle"
                      : publishChat.step === "description"
                        ? "publishStepDescription"
                        : "publishStepDetails",
                  ),
                })
              : null
          }
          focusNonce={`${panel.chatMessages.length}:${panel.awaitingConsent ? "c" : ""}:${publishChat?.step ?? ""}:${publishBusy ? "b" : ""}:${editFocus}`}
          submitOnEnter={Boolean(publishChat)}
          confirmOnEnter={panel.awaitingConsent}
          onConfirm={panel.confirmGenerate}
          onSubmit={() => {
            if (publishBusy) return;
            if (publishChat) {
              const text = panel.topic;
              panel.setTopic("");
              void answerPublishChat(text).then((result) => {
                if (typeof result === "object" && result.published) {
                  toast.success(
                    t(result.updated ? "publishUpdated" : "publishDone", {
                      title: result.title,
                    }),
                  );
                }
              });
              return;
            }
            void panel.submit();
          }}
          onCancel={() => {
            if (publishBusy || publishChat) {
              cancelPendingPublish();
              toast.message(t("publishCancelled"));
              return;
            }
            panel.cancelWork();
          }}
          submitMinLength={publishChat ? 0 : 2}
          working={panel.working}
          locked={publishBusy}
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
          selectedLabel={selectedLabel}
          selectedPreview={selected?.text ?? null}
          selected={selected}
          carouselPublic={carouselPublic}
          selectionActions={selectionActions}
          onClearSelection={() => {
            if (publishBusy) return;
            manager?.clearSelection();
          }}
          onSelectionAction={runSelectionAction}
          labels={{
            clearCommand: t("clearCommand"),
            styles: t("styles"),
            thinking: t("thinking"),
            thinkingHint: t("thinkingHint"),
            thinkingOn: t("thinkingOn"),
            thinkingOff: t("thinkingOff"),
            cancelGenerate: t("cancelGenerate"),
            cancelPublish: t("publishDialogCancel"),
            generate: t("generate"),
            selected: t("selectionSelected"),
            clearSelection: t("selectionClear"),
            publicSuggestTitle: t("publicSuggestTitle"),
            publicAsImage: t("selectionAction.makePublicImage"),
            publicAsSlide: t("selectionAction.makePublicSlide"),
            publicAsElement: t("selectionAction.makePublic"),
            publicAsCarousel: t("selectionAction.makePublicCarousel"),
            updateCarousel: t("selectionAction.updateCarousel"),
            makePrivate: t("selectionAction.makePrivate"),
            makeCarouselPrivate: t("selectionAction.makePrivateCarousel"),
            notNow: t("publicSuggestNotNow"),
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
    </GenerationPanelProvider>
  );
}