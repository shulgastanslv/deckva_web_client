import { notFound } from "next/navigation";

/** Catch unmatched /studio/* so studio/not-found.tsx renders (with studio layout). */
export default function StudioCatchAll() {
  notFound();
}
