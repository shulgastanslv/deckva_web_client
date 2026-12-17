import { prisma } from "@/lib/prisma";

/** Prefer an explicit brand string; else the user's latest brand kit name. */
export async function resolveBrandForUser(
  userId: string,
  brand: string | null | undefined,
): Promise<string | null> {
  const explicit = brand?.trim();
  if (explicit) return explicit.slice(0, 80);

  const kit = await prisma.brandKit.findFirst({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    select: { name: true },
  });
  const name = kit?.name?.trim();
  return name ? name.slice(0, 80) : null;
}
