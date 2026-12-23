import { type ChatSessionDto } from "@/actions/chat";
import { type PersonalStyleDto } from "@/actions/personal-styles";
import type { InfinityManager } from "@/lib/infinity/manager";
import { type ChatCommand } from "@/lib/studio/chat-commands";
import type { LocalChatMessage } from "@/lib/studio/chat-message";
import { RunKind } from "@/lib/studio/chat-types";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";

export type GenerationPanelSubmitHost = {
  topic: string;
  busy: boolean;
  isGenerating: boolean;
  thinking: boolean;
  slashMenuOpen: boolean;
  answers: string[];
  briefField: string | null;
  styleName: string | null;
  sessionBrand: string | null;
  chatMessages: LocalChatMessage[];
  activeSession: ChatSessionDto | undefined;
  activeCommand: ChatCommand | null;
  manager: InfinityManager | null;
  language: "ru" | "en" | "be";
  t: (key: string, values?: Record<string, string | number>) => string & {
    has?: (key: string) => boolean;
  };
  tHas: (key: string) => boolean;
  tCommands: (key: string) => string;
  workTokenRef: MutableRefObject<number>;
  slidesCountRef: MutableRefObject<number>;
  sessionBrandRef: MutableRefObject<string | null>;
  styleNameRef: MutableRefObject<string | null>;
  pendingBriefTextRef: MutableRefObject<string>;
  pendingEditRef: MutableRefObject<{
    kind: "topic" | "answer" | "skip";
    answerId?: string;
    questionId?: string;
  } | null>;
  skipQuestionsOnceRef: MutableRefObject<boolean>;
  pendingGenerateRef: MutableRefObject<{
    text: string;
    answers: string[];
    sessionId: string;
    replaceLastGeneration?: boolean;
  } | null>;
  setBusy: Dispatch<SetStateAction<boolean>>;
  setChatMessages: Dispatch<SetStateAction<LocalChatMessage[]>>;
  setAnswers: Dispatch<SetStateAction<string[]>>;
  setBriefField: Dispatch<SetStateAction<string | null>>;
  setAwaitingConsent: (value: boolean) => void;
  setTopic: Dispatch<SetStateAction<string>>;
  setSlidesCount: Dispatch<SetStateAction<number>>;
  setSessionBrand: Dispatch<SetStateAction<string | null>>;
  setPersonalStyles: Dispatch<SetStateAction<PersonalStyleDto[]>>;
  setSaveSkillOpen: (open: boolean) => void;
  beginTrace: (steps: { label: string; status: "running" | "done" | "error" }[]) => void;
  endTrace: (status: "done" | "error" | "cancelled") => void;
  ensureSession: (
    activeSession: ChatSessionDto | undefined,
  ) => Promise<string | null>;
  runGenerate: (
    text: string,
    answers: string[],
    sessionId: string,
    token: number,
    replaceLastGeneration?: boolean,
    replaceFrameIds?: string[],
    replaceObjectIds?: string[],
    selection?: string | null,
  ) => Promise<void> | void;
  runAnalyze: (
    text: string,
    session: ChatSessionDto | undefined,
    answers: string[],
    opts?: {
      skipQuestions?: boolean;
      userContent?: string;
      clarifyingAnswer?: boolean;
      format?: string | null;
    },
  ) => Promise<boolean> | boolean;
  runMedia: (
    text: string,
    runKind: RunKind,
    sessionId: string,
    token: number,
  ) => Promise<void> | void;
  pickCommand: (command: ChatCommand, asDefault?: boolean) => void;
};
