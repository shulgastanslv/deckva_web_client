import {
    BookOpen,
    Brush,
    Code,
    Feather,
    FileText,
    Lightbulb,
    MessageCircle,
    MessageSquare,
    Palette,
    PenLine,
    Sliders,
    Sparkles,
    TextQuote,
    Wand2,
    type LucideIcon,
  } from "lucide-react";
  
  const KIND_ICONS: Record<string, LucideIcon> = {
    style: Palette,
    tone: Sliders,
    format: FileText,
    template: BookOpen,
    prompt: Sparkles,
    command: Wand2,
    action: Wand2,
    message: MessageSquare,
    chat: MessageCircle,
    code: Code,
    idea: Lightbulb,
    brush: Brush,
    writing: PenLine,
    text: TextQuote,
    feather: Feather,
  };
  
  export function iconForKind(
    kind: string | null | undefined,
    fallback: LucideIcon = Sparkles,
  ): LucideIcon {
    if (!kind) return fallback;
    return KIND_ICONS[kind] ?? fallback;
  }