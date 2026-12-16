import { z } from "zod";

export const FEEDBACK_REASON_IDS = [
  "slow",
  "missing",
  "hard",
  "broken",
  "quality",
  "other",
] as const;

export type FeedbackReasonId = (typeof FEEDBACK_REASON_IDS)[number];

export const submitFeedbackSchema = z
  .object({
    reason: z.enum(FEEDBACK_REASON_IDS).nullable(),
    message: z.string().trim().max(4000),
  })
  .superRefine((value, ctx) => {
    if (!value.reason && value.message.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "empty",
        path: ["message"],
      });
    }
  });

export type SubmitFeedbackInput = z.infer<typeof submitFeedbackSchema>;
