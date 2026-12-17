import { z } from "zod";

export const FEEDBACK_SENTIMENTS = ["like", "dislike"] as const;
export type FeedbackSentiment = (typeof FEEDBACK_SENTIMENTS)[number];

/** Legacy reason chips — kept for older callers; UI uses sentiment. */
export const FEEDBACK_REASON_IDS = [
  "slow",
  "missing",
  "hard",
  "broken",
  "quality",
  "other",
] as const;

export type FeedbackReasonId = (typeof FEEDBACK_REASON_IDS)[number];

const attachmentSchema = z
  .string()
  .min(32)
  .max(2_500_000)
  .refine(
    (value) => /^data:(image\/(png|jpe?g|webp|gif)|application\/pdf);base64,/i.test(value),
    "Invalid attachment",
  );

export const submitFeedbackSchema = z
  .object({
    sentiment: z.enum(FEEDBACK_SENTIMENTS).nullable().optional(),
    reason: z.enum(FEEDBACK_REASON_IDS).nullable().optional(),
    message: z.string().trim().max(4000),
    attachments: z.array(attachmentSchema).max(4).optional(),
  })
  .superRefine((value, ctx) => {
    const hasSentiment = Boolean(value.sentiment);
    const hasReason = Boolean(value.reason);
    const hasMessage = value.message.length > 0;
    const hasFiles = (value.attachments?.length ?? 0) > 0;
    if (!hasSentiment && !hasReason && !hasMessage && !hasFiles) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "empty",
        path: ["message"],
      });
    }
  });

export type SubmitFeedbackInput = z.infer<typeof submitFeedbackSchema>;
