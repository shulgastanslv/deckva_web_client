import type { AgentFormat } from "@/lib/ai/formats";
import { type ChatSessionDto } from "@/actions/chat";
import type { InfinityManager } from "@/lib/infinity/manager";
import { type ChatCommand } from "@/lib/studio/chat-commands";
import type { LocalChatMessage } from "@/lib/studio/chat-message";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";

export type GenerationPanelSubmitHost = {
  topic: string;
  busy: boolean;
  isGenerating: boolean;
  thinking: boolean;
  slashMenuOpen: boolean;
  answers: string[];
  briefField: string | null;
  chatMessages: LocalChatMessage[];
  activeSession: ChatSessionDto | undefined;
  activeCommand: ChatCommand | null;
  manager: InfinityManager | null;
  t: (key: string) => string;
  workTokenRef: MutableRefObject<number>;
  slidesCountRef: MutableRefObject<number>;
  sessionBrandRef: MutableRefObject<string | null>;
  formatRef: MutableRefObject<AgentFormat>;
  pendingBriefTextRef: MutableRefObject<string>;
  pendingEditRef: MutableRefObject<{
    kind: "topic" | "answer" | "skip";
    answerId?: string;
    questionId?: string;
  } | null>;
  skipQuestionsOnceRef: MutableRefObject<boolean>;
  setChatMessages: Dispatch<SetStateAction<LocalChatMessage[]>>;
  setAnswers: Dispatch<SetStateAction<string[]>>;
  setBriefField: Dispatch<SetStateAction<string | null>>;
  setTopic: Dispatch<SetStateAction<string>>;
  updateSlidesPref: (count: number) => void;
  updateBrandPref: (brand: string | null) => void;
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

};
