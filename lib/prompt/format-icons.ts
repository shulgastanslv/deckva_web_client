import {
  Clapperboard,
  Film,
  Images,
  Layers,
  Megaphone,
  Presentation,
  Type,
  type LucideIcon,
} from "lucide-react";

import type { RunKind } from "@/lib/studio/chat-types";

export const FORMAT_ICONS: Record<RunKind, LucideIcon> = {
  carousel: Layers,
  presentation: Presentation,
  ad: Megaphone,
  reel: Clapperboard,
  image: Images,
  text: Type,
  video: Film,
};
