import {
  BookOpen,
  Brush,
  Clapperboard,
  Code,
  Feather,
  FileText,
  Film,
  Images,
  Layers,
  Lightbulb,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Palette,
  PenLine,
  Presentation,
  Sliders,
  Sparkles,
  TextQuote,
  Type,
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
  text: Type,
  feather: Feather,
  image: Images,
  video: Film,
  carousel: Layers,
  presentation: Presentation,
  ad: Megaphone,
  reel: Clapperboard,
  personal: Layers,
  "skill-creator": Sparkles,
};

export function iconForKind(
  kind: string | null | undefined,
  fallback: LucideIcon = Sparkles,
): LucideIcon {
  if (!kind) return fallback;
  return KIND_ICONS[kind] ?? fallback;
}
