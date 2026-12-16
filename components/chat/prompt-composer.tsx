"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUp, Square } from "lucide-react";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { NumberRoll } from "@/components/ui/number-roll";
import { VoiceInput } from "./voice-input";
import { useLocalDictate } from "@/hooks/use-local-dictate";

/* ─────────────────────────────────────────────────────────
 * PROMPT COMPOSER: where the conversation starts
 *
 *   ready      type; Enter sends, Shift+Enter adds a line
 *   submitted  sent: the arrow blurs into a spinner
 *   streaming  the spinner blurs into Stop
 *   error      ready to try again
 *   disabled   with a reason, e.g. a rate limit, folding open
 *              above the field
 *
 * Near the limit a counter opens in and rolls as you type;
 * attachments fold open above the field as the first one lands.
 *
 * status takes useChat's status as is. Files come in through the
 * paperclip, paste or drag and drop; render them as chips in the
 * attachments slot. The toolbar slot fits a mode switcher.
 * ───────────────────────────────────────────────────────── */

export type ComposerStatus = "ready" | "submitted" | "streaming" | "error";

export interface PromptComposerProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSubmit: (value: string) => void;
  onStop?: () => void;
  /** Pass useChat's status straight through. */
  status?: ComposerStatus;
  placeholder?: string;
  /** Empty-field lines. They crossfade while the field is empty. */
  placeholders?: string[];
  disabled?: boolean;
  /** Shown above the input while disabled, e.g. "You've reached today's limit." */
  disabledReason?: React.ReactNode;
  /** Enables the paperclip, paste and drop. */
  onFilesSelected?: (files: File[]) => void;
  accept?: string;
  /** Attachment chips, shown above the text. */
  attachments?: React.ReactNode;
  /** Controls at the bottom left, e.g. a mode switcher. */
  toolbar?: React.ReactNode;
  /** Replaces the attach button. File input and drag-and-drop stay. */
  leading?: React.ReactNode;
  /** Fired when the text field is focused or blurred. */
  onFieldFocus?: () => void;
  onFieldBlur?: () => void;
  /** The hidden file input, so a custom leading control can open it. */
  fileInputRef?: React.Ref<HTMLInputElement>;
  maxLength?: number;
  /** Allow sending with no text, e.g. when files are attached. */
  allowEmpty?: boolean;
  autoFocus?: boolean;
}

const ICON_BUTTON =
  "relative flex size-9 min-h-9 min-w-9 shrink-0 items-center justify-center rounded-md";
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
const MORPH = "cubic-bezier(0.16,1,0.3,1)";
const FADE = 14;

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useReducedMotion = () =>
  React.useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);

/** Icons trade places through a blur: the old one shrinks away as the new one grows in. */
const swap = (on: boolean, reduced: boolean): React.CSSProperties => ({
  opacity: on ? 1 : 0,
  transform: on ? "none" : "scale(0.6)",
  filter: on ? "none" : "blur(3px)",
  transition: reduced ? "none" : `opacity 260ms ${MORPH}, transform 380ms ${MORPH}, filter 260ms ${MORPH}`,
});

/** A block that folds open to its height and shut again, keeping what it showed while it closes. */
function CyclingPlaceholder({ phrase }: { phrase: string }) {
  return (
    <span
      key={phrase}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-3.5 top-3.5 line-clamp-2 text-[15px] leading-6 text-muted-foreground/70 motion-safe:animate-[ui-fade-up_420ms_cubic-bezier(0.16,1,0.3,1)_both]"
    >
      {phrase}
    </span>
  );
}

function Fold({ show, reduced, children }: { show: boolean; reduced: boolean; children: React.ReactNode }) {
  const [last, setLast] = React.useState(children);
  if (show && children !== last) setLast(children);
  return (
    <div
      aria-hidden={!show || undefined}
      inert={!show}
      className="grid"
      style={{
        gridTemplateRows: show ? "1fr" : "0fr",
        opacity: show ? 1 : 0,
        transition: reduced ? "none" : `grid-template-rows 380ms ${MORPH}, opacity ${show ? "280ms" : "140ms"} ${MORPH}`,
      }}
    >
      <div className="min-h-0 overflow-hidden">{show ? children : last}</div>
    </div>
  );
}

export function PromptComposer({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onStop,
  status = "ready",
  placeholder = "Ask anything",
  placeholders,
  disabled = false,
  disabledReason,
  onFilesSelected,
  accept,
  attachments,
  toolbar,
  leading,
  onFieldFocus,
  onFieldBlur,
  fileInputRef,
  maxLength,
  allowEmpty = false,
  autoFocus,
  className = "",
  ...props
}: PromptComposerProps) {
  const reduced = useReducedMotion();
  const [own, setOwn] = React.useState(defaultValue);
  const [dragging, setDragging] = React.useState(false);
  const text = value ?? own;
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const thumb = React.useRef<HTMLSpanElement>(null);
  const fadeTimer = React.useRef(0);
  const drag = React.useRef<{ y: number; top: number } | null>(null);
  const [overflows, setOverflows] = React.useState(false);
  const busy = status === "submitted" || status === "streaming";
  const phrases = React.useMemo(
    () => (placeholders ?? []).map((line) => line.trim()).filter(Boolean),
    [placeholders],
  );
  const cycle = phrases.length > 0 && text.length === 0;
  const cycleLabel = phrases[0] ?? placeholder;
  const canSend = !disabled && !busy && (allowEmpty || text.trim().length > 0) && (maxLength === undefined || text.length <= maxLength);

  const setText = (next: string) => {
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };

  // Edge fades and custom scroll thumb, painted straight to the elements.
  const paint = React.useCallback(
    (show: boolean) => {
      const el = textareaRef.current;
      const t = thumb.current;
      if (!el) return;
      const max = el.scrollHeight - el.clientHeight;
      const top = max > 1 ? Math.min(FADE, el.scrollTop) : 0;
      const bottom = max > 1 ? Math.min(FADE, max - el.scrollTop) : 0;
      const mask = `linear-gradient(to bottom, transparent 0, #000 ${top}px, #000 calc(100% - ${bottom}px), transparent 100%)`;
      el.style.maskImage = mask;
      el.style.webkitMaskImage = mask;
      if (!t) return;
      if (max <= 1) {
        t.style.opacity = "0";
        return;
      }
      const track = el.clientHeight - 12;
      const size = Math.max(24, (el.clientHeight / el.scrollHeight) * track);
      t.style.height = `${size}px`;
      t.style.transform = `translateY(${6 + (el.scrollTop / max) * (track - size)}px)`;
      if (show) {
        t.style.opacity = "1";
        window.clearTimeout(fadeTimer.current);
        fadeTimer.current = window.setTimeout(() => {
          if (!drag.current && thumb.current) thumb.current.style.opacity = "0";
        }, 900);
      }
    },
    [],
  );

  React.useEffect(() => () => window.clearTimeout(fadeTimer.current), []);

  // Grow with the text, up to a scrolling maximum.
  // Skip the hidden sheet: measuring it writes height 0 and the field never recovers.
  React.useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const fit = () => {
      if (el.clientWidth === 0) return;
      el.style.height = "auto";
      const nextH = Math.min(Math.max(el.scrollHeight, 48), 200);
      el.style.height = `${nextH}px`;
      setOverflows(el.scrollHeight > nextH + 1);
      paint(false);
    };
    fit();
    const parent = el.parentElement;
    if (!parent) return;
    let width = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      fit();
    });
    observer.observe(parent);
    return () => observer.disconnect();
  }, [text, paint]);

  const submit = () => {
    if (!canSend) return;
    onSubmit(text);
    if (value === undefined) setOwn("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const takeFiles = (list: FileList | null) => {
    if (!list || list.length === 0 || !onFilesSelected) return false;
    onFilesSelected(Array.from(list));
    return true;
  };

  const action = busy ? (status === "streaming" && onStop ? "stop" : "wait") : "send";
  const locale = useLocale();
  const tVoice = useTranslations("editor.ai");
  const dictate = useLocalDictate((said) => {
    const next = text.trim() ? `${text.trim()} ${said}` : said;
    setText(next);
  }, locale === "en" ? "english" : "russian");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      onDragOver={(e) => {
        if (!onFilesSelected || !e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={(e) => {
        if (!onFilesSelected) return;
        e.preventDefault();
        setDragging(false);
        takeFiles(e.dataTransfer.files);
      }}
      className={`relative rounded-2xl border border-border bg-background shadow-none transition-colors focus-within:border-foreground/15 ${
        dragging ? "border-dashed border-foreground/30 bg-muted/30" : ""
      } ${className}`}
      {...props}
    >
      <Fold show={Boolean(disabled && disabledReason)} reduced={reduced}>
        <div className="px-3.5 py-2 text-[13px] text-muted-foreground">{disabledReason}</div>
      </Fold>

      <Fold show={Boolean(attachments)} reduced={reduced}>
        <div className="flex flex-wrap gap-1.5 px-2.5 pt-2.5 sm:gap-2 sm:px-3 sm:pt-3">{attachments}</div>
      </Fold>

      <div className="relative">
        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          autoFocus={autoFocus}
          disabled={disabled}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onPaste={(e) => {
            if (takeFiles(e.clipboardData.files) && !e.clipboardData.getData("text")) e.preventDefault();
          }}
          onFocus={onFieldFocus}
          onBlur={onFieldBlur}
          onScroll={() => paint(true)}
          className={`block min-h-12 max-h-[200px] w-full resize-none bg-transparent px-3.5 pt-3.5 pb-1 text-[15px] leading-6 text-foreground outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed disabled:opacity-60 max-md:text-base [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            overflows ? "pr-5 sm:pr-6" : ""
          }`}
        />
        {overflows && (
          <span
            aria-hidden="true"
            className="absolute right-0 top-0 h-full w-4 touch-none"
            onPointerDown={(e) => {
              const el = textareaRef.current;
              if (!el) return;
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { y: e.clientY, top: el.scrollTop };
              paint(true);
            }}
            onPointerMove={(e) => {
              const el = textareaRef.current;
              const d = drag.current;
              if (!el || !d) return;
              const size = parseFloat(thumb.current?.style.height ?? "24");
              const track = el.clientHeight - 12 - size;
              el.scrollTop = d.top + ((e.clientY - d.y) / Math.max(1, track)) * (el.scrollHeight - el.clientHeight);
            }}
            onPointerUp={() => {
              drag.current = null;
              paint(true);
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
          >
            <span
              ref={thumb}
              className="absolute right-1.5 top-0 w-[3px] rounded-full bg-foreground/25 transition-[opacity,width] duration-300 hover:w-[5px] hover:bg-foreground/35"
              style={{ opacity: 0 }}
            />
          </span>
        )}
      </div>

      <div className="flex items-center gap-1 px-2 pb-2 pt-1">
        {leading ?? (onFilesSelected ? (
            <button
              type="button"
              aria-label="Attach files"
              disabled={disabled}
              onClick={() => fileRef.current?.click()}
              className={`cursor-pointer disabled:cursor-default flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground disabled:opacity-40 ${FOCUS}`}
            >
              <Plus className="size-5 stroke-[1.5]" />
            </button>
        ) : null)}
        {onFilesSelected && (
          <>
            <input
              ref={(node) => {
                fileRef.current = node;
                if (typeof fileInputRef === "function") fileInputRef(node);
                else if (fileInputRef) fileInputRef.current = node;
              }}
              type="file"
              multiple
              accept={accept}
              className="hidden"
              onChange={(e) => {
                takeFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </>
        )}
        {toolbar && (
          <div className="flex min-w-0 items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {toolbar}
          </div>
        )}

        <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-0.5">
          <VoiceInput
            className="min-w-0 flex-1"
            align="end"
            status={disabled ? "idle" : dictate.status}
            level={dictate.level}
            startedAt={dictate.startedAt}
            onStart={disabled ? undefined : () => void dictate.start()}
            onStop={dictate.stop}
            onCancel={dictate.cancel}
            labels={{
              dictate: tVoice("dictate"),
              stop: tVoice("dictateStop"),
              transcribing: tVoice("transcribing"),
              listening: tVoice("listening"),
              cancel: tVoice("cancel"),
              dismiss: tVoice("micDismiss"),
              blockedTitle: tVoice("micBlocked"),
              blockedBody: tVoice("micBlockedHint"),
              missedTitle: tVoice("micMissed"),
              missedBody: tVoice("micMissedHint"),
              tryAgain: tVoice("tryAgain"),
            }}
          />
          {maxLength !== undefined && (
            // Opens in near the limit and rolls as you type; red once you're over.
            <span
              aria-hidden={text.length <= maxLength * 0.8 || undefined}
              className="grid"
              style={{
                gridTemplateColumns: text.length > maxLength * 0.8 ? "1fr" : "0fr",
                opacity: text.length > maxLength * 0.8 ? 1 : 0,
                transition: reduced ? "none" : `grid-template-columns 380ms ${MORPH}, opacity 260ms ${MORPH}`,
              }}
            >
              <span
                className={`flex min-w-0 items-baseline overflow-hidden whitespace-nowrap font-mono text-[11px] tabular-nums transition-colors duration-300 ${
                  text.length > maxLength ? "text-red-500" : "text-muted-foreground"
                }`}
              >
                <NumberRoll value={text.length} duration={300} />/{maxLength}
              </span>
            </span>
          )}
          <button
            type={action === "send" ? "submit" : "button"}
            aria-label={action === "stop" ? "Stop" : action === "wait" ? "Sending" : "Send"}
            disabled={action === "send" ? !canSend : action === "wait"}
            onClick={action === "stop" ? onStop : undefined}
            className={`cursor-pointer disabled:cursor-default relative flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-foreground shadow-none transition-[opacity,transform] duration-200 active:scale-95 disabled:opacity-40 ${FOCUS}`}
          >
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={swap(action === "send", reduced)}>
              <ArrowUp className="size-5 stroke-[1.5]" />
            </span>
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={swap(action === "stop", reduced)}>
              <Square fill="currentColor" className="size-3" />
            </span>
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={swap(action === "wait", reduced)}>
              {/* Spins only while it's showing. */}
              <span className={`size-3.5 rounded-full border-[1.5px] border-current/35 border-t-current motion-reduce:animate-none ${action === "wait" ? "animate-spin" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl bg-background/85 text-[13px] font-normal text-foreground"
        style={{ opacity: dragging ? 1 : 0, transition: reduced ? "none" : `opacity 200ms ${MORPH}` }}
      >
        Drop files to attach
      </div>
    </form>
  );
}
