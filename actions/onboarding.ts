"use server";

import { requireUserId } from "@/lib/auth/session";
import { messages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import {
  isOnboardingOrgSize,
  isOnboardingSource,
  isOnboardingUseCase,
  type OnboardingOrgSizeId,
  type OnboardingSourceId,
  type OnboardingUseCaseId,
} from "@/lib/studio/onboarding";

type Result<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

export type OnboardingState = {
  completed: boolean;
  useCase: string | null;
  orgSize: string | null;
  attribution: string | null;
  marketingEmailOptIn: boolean;
};

export async function getOnboardingState(): Promise<
  Result<{ state: OnboardingState }>
> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        onboardingCompletedAt: true,
        onboardingUseCase: true,
        onboardingOrgSize: true,
        onboardingAttribution: true,
        marketingEmailOptIn: true,
      },
    });
    if (!user) return { success: false, error: messages.errors.accountNotFound };

    return {
      success: true,
      state: {
        completed: Boolean(user.onboardingCompletedAt),
        useCase: user.onboardingUseCase,
        orgSize: user.onboardingOrgSize,
        attribution: user.onboardingAttribution,
        marketingEmailOptIn: user.marketingEmailOptIn,
      },
    };
  } catch (err) {
    console.error("getOnboardingState error:", err);
    return { success: false, error: messages.errors.loadProfile };
  }
}

export async function completeOnboarding(input: {
  useCase?: string | null;
  orgSize?: string | null;
  attribution?: string | null;
  marketingEmailOptIn?: boolean;
  skip?: boolean;
}): Promise<Result<{ state: OnboardingState }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const useCase =
      typeof input.useCase === "string" && isOnboardingUseCase(input.useCase)
        ? (input.useCase as OnboardingUseCaseId)
        : null;
    const orgSize =
      typeof input.orgSize === "string" && isOnboardingOrgSize(input.orgSize)
        ? (input.orgSize as OnboardingOrgSizeId)
        : null;
    const attribution =
      typeof input.attribution === "string" &&
      isOnboardingSource(input.attribution)
        ? (input.attribution as OnboardingSourceId)
        : null;

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        onboardingCompletedAt: new Date(),
        onboardingUseCase: input.skip ? undefined : useCase,
        onboardingOrgSize:
          input.skip || useCase !== "work" ? null : orgSize,
        onboardingAttribution: input.skip ? undefined : attribution,
        marketingEmailOptIn: Boolean(input.marketingEmailOptIn),
      },
      select: {
        onboardingCompletedAt: true,
        onboardingUseCase: true,
        onboardingOrgSize: true,
        onboardingAttribution: true,
        marketingEmailOptIn: true,
      },
    });

    return {
      success: true,
      state: {
        completed: Boolean(user.onboardingCompletedAt),
        useCase: user.onboardingUseCase,
        orgSize: user.onboardingOrgSize,
        attribution: user.onboardingAttribution,
        marketingEmailOptIn: user.marketingEmailOptIn,
      },
    };
  } catch (err) {
    console.error("completeOnboarding error:", err);
    return { success: false, error: messages.errors.loadProfile };
  }
}
