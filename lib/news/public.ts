import { prisma } from "@/lib/prisma";

export type PublicNewsItem = {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  cover: string | null;
  createdAt: string;
  authorName: string | null;
};

export async function getPublicNewsList(
  take = 30,
): Promise<PublicNewsItem[]> {
  const rows = await prisma.news.findMany({
    orderBy: { createdAt: "desc" },
    take,
    include: { author: { select: { name: true, email: true } } },
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    cover: row.cover,
    createdAt: row.createdAt.toISOString(),
    authorName: row.author.name || row.author.email,
  }));
}
