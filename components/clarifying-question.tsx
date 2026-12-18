"use client";

import * as React from "react";
import { ArrowUp } from "lucide-react";
import { NumberRoll } from "./number-roll";

/* ─────────────────────────────────────────────────────────
 * CLARIFYING QUESTION: the agent pauses to ask
 *
 *   asking    the question and its options; press 1–9 or click
 *   other     "Something else" turns into a field in place
 *   multiple  options toggle (their checks draw themselves), then
 *             "Continue · 3", the count rolling as you pick
 *   answered  the card folds into one line: question · answer
 *   skipped   "Skipped, the agent will decide"
 *
 * Pair it with a client-side tool that has no execute: render it
 * for the tool's input and send the answer back as the output.
 * ───────────────────────────────────────────────────────── */

export interface QuestionOption {
  id: string;
  label: string;
  description?: string;
}

export interface QuestionAnswer {
  ids: string[];
  labels: string[];
  /** What they typed under "Something else". */
  other?: string;
}

export interface ClarifyingQuestionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  question: string;
  detail?: string;
  options: QuestionOption[];
  /** Allow several answers, confirmed with Continue. */
  multiple?: boolean;
  /** Offer "Something else" with a field. */
  allowOther?: boolean;
  otherLabel?: string;
  /** The answer once given, e.g. the tool's output. */
  answer?: QuestionAnswer | null;
  onAnswer: (answer: QuestionAnswer) => void;
  /** Shows Skip; the agent continues with its own choice. */
  onSkip?: () => void;
  skipLabel?: string;
  skipped?: boolean;
  skippedText?: string;
  autoFocus?: boolean;
  /** When false (default), keep the full question + options visible after answer. */
  collapseOnAnswer?: boolean;
}

const OTHER = "__other__";
const EASE = "cubic-bezier(0.23,1,0.32,1)";
const MORPH = "cubic-bezier(0.16,1,0.3,1)";
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useReducedMotion = () =>
  React.useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);

function DrawnCheck({ drawn, reduced, className = "size-3" }: { drawn: boolean; reduced: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        style={{ strokeDashoffset: drawn ? 0 : 1, transition: drawn && !reduced ? `stroke-dashoffset 320ms ${MORPH} 60ms` : "none" }}
      />
    </svg>
  );
}

export function ClarifyingQuestion({
  question,
  detail,
  options,
  multiple = false,
  allowOther = true,
  otherLabel = "Something else",
  answer,
  onAnswer,
  onSkip,
  skipLabel = "Skip",
  skipped = false,
  skippedText = "the agent will decide",
  autoFocus = false,
  collapseOnAnswer = false,
  className = "",
  ...props
}: ClarifyingQuestionProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const [own, setOwn] = React.useState<QuestionAnswer | null>(null);
  const [ownSkipped, setOwnSkipped] = React.useState(false);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [otherOpen, setOtherOpen] = React.useState(false);
  const [otherText, setOtherText] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [highlight, setHighlight] = React.useState({ top: 0, height: 0, ready: false });

  const surfaceRef = React.useRef<HTMLDivElement>(null);
  const rowRefs = React.useRef<(HTMLButtonElement | HTMLDivElement | null)[]>([]);
  const otherRef = React.useRef<HTMLInputElement>(null);

  const [seenQuestion, setSeenQuestion] = React.useState(question);
  const questionChanged = question !== seenQuestion;
  if (questionChanged) {
    setSeenQuestion(question);
    setOwn(null);
    setOwnSkipped(false);
    setPicked([]);
    setOtherOpen(false);
    setOtherText("");
    setActive(0);
    setHighlight({ top: 0, height: 0, ready: false });
  }

  const final = answer ?? (questionChanged ? null : own);
  const isSkipped = skipped || (!questionChanged && ownSkipped);
  const done = Boolean(final) || isSkipped;
  const rows = allowOther ? [...options, { id: OTHER, label: otherLabel }] : options;

  // The options are about to fold away: keep focus on the card instead of dropping it on the page.
  const fold = () => {
    if (surfaceRef.current?.contains(document.activeElement)) surfaceRef.current.focus({ preventScroll: true });
  };

  React.useEffect(() => {
    if (autoFocus && !done) (rowRefs.current[0] as HTMLElement | null)?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (otherOpen) otherRef.current?.focus({ preventScroll: true });
  }, [otherOpen]);

  // Digits also answer when nothing else has focus (never while typing in a field).
  const chooseRef = React.useRef<(i: number) => void>(() => {});
  React.useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      const focused = document.activeElement;
      if ((focused && focused !== document.body) || e.metaKey || e.ctrlKey || e.altKey || !/^[1-9]$/.test(e.key)) return;
      if (Number(e.key) > rows.length) return;
      e.preventDefault();
      chooseRef.current(Number(e.key) - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [done, rows.length]);

  // The highlight slides to the active row and takes its height.
  React.useLayoutEffect(() => {
    const row = rowRefs.current[active];
    if (!row || done) return;
    const top = row.offsetTop;
    const height = row.offsetHeight;
    setHighlight((h) => (h.top === top && h.height === height && h.ready ? h : { top, height, ready: h.height > 0 }));
  }, [active, otherOpen, done, rows.length]);

  const submit = (picks: string[], other?: string) => {
    const order = (x: string) => options.findIndex((o) => o.id === x);
    const ids = [...picks].sort((a, b) => order(a) - order(b));
    const next: QuestionAnswer = {
      ids,
      labels: ids.map((i) => options.find((o) => o.id === i)?.label ?? i),
      ...(other ? { other } : {}),
    };
    fold();
    if (answer === undefined) setOwn(next);
    onAnswer(next);
  };

  const skip = () => {
    fold();
    setOwnSkipped(true);
    onSkip?.();
  };

  const choose = (i: number) => {
    const row = rows[i];
    if (!row) return;
    setActive(i);
    if (row.id === OTHER) {
      setOtherOpen((o) => (multiple ? !o : true));
      return;
    }
    if (multiple) setPicked((p) => (p.includes(row.id) ? p.filter((x) => x !== row.id) : [...p, row.id]));
    else submit([row.id]);
  };

  React.useLayoutEffect(() => {
    chooseRef.current = choose;
  });

  const submitOther = () => {
    const text = otherText.trim();
    if (!text) return;
    if (multiple) submit(picked, text);
    else submit([], text);
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    if (/^[1-9]$/.test(e.key) && Number(e.key) <= rows.length) {
      e.preventDefault();
      choose(Number(e.key) - 1);
      (rowRefs.current[Number(e.key) - 1] as HTMLElement | null)?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (active + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
      setActive(next);
      (rowRefs.current[next] as HTMLElement | null)?.focus();
    }
  };

  const summary = final ? [...final.labels, final.other].filter(Boolean).join(", ") : "";
  const receipt = isSkipped && !final ? `Skipped, ${skippedText}` : summary;
  const count = picked.length + (otherOpen && otherText.trim() ? 1 : 0);
  const canContinue = count > 0;

  const foldAway = done && collapseOnAnswer;
  const answeredIds = new Set(final?.ids ?? []);
  const answeredOther = final?.other?.trim() ?? "";

  return (
    <div
      ref={surfaceRef}
      tabIndex={-1}
      className={`overflow-hidden rounded-md bg-muted/40 outline-none dark:bg-muted/30 ${className}`}
      {...props}
    >
      {foldAway ? (
        <div className="flex min-w-0 items-center gap-2 px-3.5 py-3 text-[13px]">
          <span
            aria-hidden
            className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
          >
            <DrawnCheck drawn reduced={reduced} className="size-2.5" />
          </span>
          <span title={question} className="min-w-0 truncate text-muted-foreground">
            {question}
          </span>
          <span aria-hidden className="shrink-0 text-muted-foreground/50">
            ·
          </span>
          <span title={receipt} className="min-w-0 truncate font-normal text-foreground">
            {receipt}
          </span>
        </div>
      ) : null}
      <span role="status" className="sr-only">
        {done ? `${question}: ${receipt}` : ""}
      </span>

      <div
        inert={foldAway || undefined}
        aria-hidden={foldAway || undefined}
        className="grid"
        style={{
          gridTemplateRows: foldAway ? "0fr" : "1fr",
          opacity: foldAway ? 0 : 1,
          transition: reduced
            ? "none"
            : `grid-template-rows 460ms ${MORPH}, opacity ${foldAway ? "180ms" : "320ms"} ${MORPH}`,
        }}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="p-3.5">
            <div className="pb-2.5">
              <p id={`${id}-q`} className="text-[16px] font-normal leading-snug text-foreground">
                {question}
              </p>
              {detail && (
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                  {detail}
                </p>
              )}
              {done && !foldAway ? (
                <p className="mt-2 text-[13px] leading-snug text-muted-foreground">
                  {isSkipped && !final ? (
                    <>Skipped · {skippedText}</>
                  ) : (
                    <>
                      Answer ·{" "}
                      <span className="text-foreground">{receipt}</span>
                    </>
                  )}
                </p>
              ) : null}
            </div>

            <div
              role={multiple ? "group" : "radiogroup"}
              aria-labelledby={`${id}-q`}
              onKeyDown={done ? undefined : onListKey}
              className="relative"
            >
              {!done ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 rounded-md bg-background/80"
                  style={{
                    height: highlight.height,
                    transform: `translateY(${highlight.top}px)`,
                    transition:
                      highlight.ready && !reduced
                        ? `transform 200ms ${EASE}, height 200ms ${EASE}`
                        : "none",
                  }}
                />
              ) : null}
              {rows.map((row, i) => {
                const isOther = row.id === OTHER;
                const selected =
                  done &&
                  (isOther
                    ? Boolean(answeredOther)
                    : answeredIds.has(row.id) ||
                      Boolean(
                        final?.labels.some(
                          (label) =>
                            label.trim().toLowerCase() ===
                            row.label.trim().toLowerCase(),
                        ),
                      ));
                const checked = done
                  ? selected
                  : isOther
                    ? otherOpen
                    : picked.includes(row.id);
                const description =
                  "description" in row ? row.description : undefined;
                const marker = multiple ? (
                  <span
                    aria-hidden="true"
                    className={`flex size-[18px] shrink-0 items-center justify-center rounded-md transition-colors duration-200 ${
                      checked
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <DrawnCheck drawn={checked} reduced={reduced} />
                  </span>
                ) : (
                  <kbd
                    aria-hidden="true"
                    className={`flex size-[18px] shrink-0 items-center justify-center rounded-md font-mono text-[10.5px] transition-colors ${
                      done
                        ? checked
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/40 text-muted-foreground/70"
                        : i === active
                          ? "bg-background text-foreground"
                          : "bg-muted/60 text-muted-foreground"
                    }`}
                  >
                    {done && checked ? (
                      <DrawnCheck drawn reduced={reduced} className="size-2.5" />
                    ) : (
                      i + 1
                    )}
                  </kbd>
                );

                if (isOther && otherOpen && !done) {
                  return (
                    <div
                      key={row.id}
                      ref={(el) => {
                        rowRefs.current[i] = el;
                      }}
                      className="relative flex min-h-10 items-center gap-3 rounded-md px-2.5"
                    >
                      {marker}
                      <input
                        ref={otherRef}
                        value={otherText}
                        onChange={(e) => setOtherText(e.target.value)}
                        onFocus={() => setActive(i)}
                        onKeyDown={(e) => {
                          if (e.nativeEvent.isComposing) return;
                          if (e.key === "Enter") {
                            e.preventDefault();
                            submitOther();
                          } else if (e.key === "Escape") {
                            e.preventDefault();
                            setOtherOpen(false);
                            requestAnimationFrame(() =>
                              (rowRefs.current[i] as HTMLElement | null)?.focus(),
                            );
                          }
                        }}
                        placeholder="Type your answer"
                        aria-label={otherLabel}
                        className="h-8 min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground"
                      />
                      {!multiple && (
                        <button
                          type="button"
                          aria-label="Send answer"
                          disabled={!otherText.trim()}
                          onClick={submitOther}
                          className={`cursor-pointer disabled:cursor-default flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-[opacity,transform] active:scale-[0.94] disabled:opacity-30 ${FOCUS}`}
                        >
                          <ArrowUp className="size-3.5" strokeWidth={2.4} />
                        </button>
                      )}
                    </div>
                  );
                }

                if (done) {
                  return (
                    <div
                      key={row.id}
                      className={`relative flex min-h-10 w-full items-center gap-3 rounded-md px-2.5 py-2 ${
                        checked ? "bg-background/70" : "opacity-55"
                      }`}
                    >
                      {marker}
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[13px] font-normal ${
                            checked ? "text-foreground" : "text-muted-foreground"
                          }`}
                        >
                          {isOther
                            ? answeredOther || `${row.label}…`
                            : row.label}
                        </span>
                        {description && (
                          <span className="mt-px block text-[12px] leading-snug text-muted-foreground">
                            {description}
                          </span>
                        )}
                      </span>
                    </div>
                  );
                }

                return (
                  <button
                    key={row.id}
                    ref={(el) => {
                      rowRefs.current[i] = el;
                    }}
                    type="button"
                    role={multiple ? "checkbox" : "radio"}
                    aria-checked={multiple ? checked : false}
                    tabIndex={i === active ? 0 : -1}
                    onClick={() => choose(i)}
                    onPointerMove={() => i !== active && setActive(i)}
                    onFocus={() => setActive(i)}
                    className="cursor-pointer relative flex min-h-10 w-full items-center gap-3 rounded-md px-2.5 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/20"
                  >
                    {marker}
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[13px] font-normal ${
                          isOther ? "text-muted-foreground" : "text-foreground"
                        }`}
                      >
                        {isOther ? `${row.label}…` : row.label}
                      </span>
                      {description && (
                        <span className="mt-px block text-[12px] leading-snug text-muted-foreground">
                          {description}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {!done && (onSkip || multiple) && (
              <div className="flex items-center justify-between gap-2 pt-2">
                {onSkip ? (
                  <button
                    type="button"
                    onClick={skip}
                    className={`cursor-pointer h-8 rounded-md px-2.5 text-[13px] font-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground ${FOCUS}`}
                  >
                    {skipLabel}
                  </button>
                ) : (
                  <span />
                )}
                {multiple && (
                  <button
                    type="button"
                    disabled={!canContinue}
                    onClick={() =>
                      submit(
                        picked,
                        otherOpen && otherText.trim()
                          ? otherText.trim()
                          : undefined,
                      )
                    }
                    className={`cursor-pointer disabled:cursor-default inline-flex h-8 items-center rounded-md bg-primary px-3.5 text-[13px] font-normal text-primary-foreground transition-[opacity,transform] duration-300 active:scale-[0.96] disabled:opacity-35 ${FOCUS}`}
                  >
                    Continue
                    <span
                      aria-hidden="true"
                      className="grid"
                      style={{
                        gridTemplateColumns: count > 0 ? "1fr" : "0fr",
                        opacity: count > 0 ? 1 : 0,
                        transition: reduced
                          ? "none"
                          : `grid-template-columns 380ms ${MORPH}, opacity 260ms ${MORPH}`,
                      }}
                    >
                      <span className="flex min-w-0 items-baseline overflow-hidden whitespace-nowrap tabular-nums">
                        &nbsp;·&nbsp;
                        <NumberRoll value={Math.max(count, 1)} duration={500} />
                      </span>
                    </span>
                    {count > 0 && (
                      <span className="sr-only">, {count} selected</span>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
