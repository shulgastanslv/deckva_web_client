import { prisma } from "@/lib/prisma";

export async function withIdempotency<T>(
  key: string | null,
  run: () => Promise<T>,
): Promise<T> {
  if (!key) return run();
  const existing = await prisma.adminIdempotency.findUnique({ where: { key } });
  if (existing) return existing.response as T;
  const result = await run();
  try {
    await prisma.adminIdempotency.create({
      data: { key, response: result as never },
    });
  } catch {
    const raced = await prisma.adminIdempotency.findUnique({ where: { key } });
    if (raced) return raced.response as T;
  }
  return result;
}
