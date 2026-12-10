"use server";

import { requireUserId } from "@/lib/auth/session";
import { emailIsAdmin } from "@/lib/auth-role";
import { isValidEmail, normalizeEmail } from "@/lib/email-address";
import { messages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { isPlatformAdmin } from "@/lib/roles";
import { promotePlatformAdmin } from "@/lib/studio/admin-unlimited";

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  cover: string | null;
  images: string[];
  createdAt: string;
  authorName: string | null;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  href: string | null;
  createdAt: string;
  read: boolean;
  /** Full news post, when this inbox row came from the news desk. */
  cover?: string | null;
  images?: string[];
  excerpt?: string | null;
  article?: string | null;
  authorName?: string | null;
}

async function requireAdminId(): Promise<string | null> {
  const userId = await requireUserId();
  if (!userId) return null;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true },
  });
  if (!user) return null;
  if (isPlatformAdmin(user.role) || emailIsAdmin(user.email)) {
    await promotePlatformAdmin(user.id);
    return user.id;
  }
  return null;
}


export async function listPublishedNews(): Promise<ActionResult<{ news: NewsItem[] }>> {
  try {
    const rows = await prisma.news.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { author: { select: { name: true, email: true } } },
    });
    return {
      success: true,
      news: rows.map((row) => ({
        id: row.id,
        title: row.title,
        excerpt: row.excerpt,
        body: row.body,
        cover: row.cover,
        images: row.images,
        createdAt: row.createdAt.toISOString(),
        authorName: row.author.name || row.author.email,
      })),
    };
  } catch (err) {
    console.error("listPublishedNews error:", err);
    return { success: false, error: messages.errors.loadNews };
  }
}

export async function listNews(): Promise<ActionResult<{ news: NewsItem[] }>> {
  try {
    if (!(await requireAdminId())) return { success: false, error: messages.errors.adminsOnly };
    const rows = await prisma.news.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { author: { select: { name: true, email: true } } },
    });
    return {
      success: true,
      news: rows.map((row) => ({
        id: row.id,
        title: row.title,
        excerpt: row.excerpt,
        body: row.body,
        cover: row.cover,
        images: row.images,
        createdAt: row.createdAt.toISOString(),
        authorName: row.author.name || row.author.email,
      })),
    };
  } catch (err) {
    console.error("listNews error:", err);
    return { success: false, error: messages.errors.loadNews };
  }
}

function isDataImage(value: string): boolean {
  return /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(value);
}

async function notifyEveryone(title: string, body: string, newsId?: string) {
  const users = await prisma.user.findMany({ select: { id: true } });
  if (users.length === 0) return;
  await prisma.notification.createMany({
    data: users.map((user) => ({
      title,
      body,
      href: null,
      userId: user.id,
      newsId: newsId ?? null,
    })),
  });
}

export async function getNewsPost(
  id: string,
): Promise<ActionResult<{ post: NewsItem }>> {
  try {
    const row = await prisma.news.findUnique({
      where: { id },
      include: { author: { select: { name: true, email: true } } },
    });
    if (!row) return { success: false, error: messages.errors.generic };
    return {
      success: true,
      post: {
        id: row.id,
        title: row.title,
        excerpt: row.excerpt,
        body: row.body,
        cover: row.cover,
        images: row.images,
        createdAt: row.createdAt.toISOString(),
        authorName: row.author.name || row.author.email,
      },
    };
  } catch (err) {
    console.error("getNewsPost error:", err);
    return { success: false, error: messages.errors.loadNews };
  }
}

const NEWS_IMAGE_MAX = 8;
const NEWS_IMAGE_CHARS = 1_500_000;

function takeNewsImage(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;
  if (!isDataImage(raw) || raw.length > NEWS_IMAGE_CHARS) return null;
  return raw;
}

export async function publishNews(input: {
  title: string;
  excerpt?: string;
  body: string;
  cover?: string | null;
  images?: string[];
}): Promise<ActionResult<{ newsId: string }>> {
  try {
    const authorId = await requireAdminId();
    if (!authorId) return { success: false, error: messages.errors.adminsOnly };
    const title = input.title.trim();
    const body = input.body.trim();
    const excerpt = (input.excerpt ?? "").trim().slice(0, 280);
    if (!title || !body) return { success: false, error: messages.errors.titleAndTextRequired };
    let cover: string | null = null;
    if (typeof input.cover === "string" && input.cover.trim()) {
      cover = takeNewsImage(input.cover);
      if (!cover) return { success: false, error: messages.errors.feedbackImages };
    }
    const images: string[] = [];
    for (const item of (input.images ?? []).slice(0, NEWS_IMAGE_MAX)) {
      const image = takeNewsImage(item);
      if (!image) return { success: false, error: messages.errors.feedbackImages };
      images.push(image);
    }

    const news = await prisma.news.create({
      data: { title, excerpt, body, cover, images, authorId },
      select: { id: true },
    });
    await notifyEveryone(title, excerpt || body.slice(0, 180), news.id);
    return { success: true, newsId: news.id };
  } catch (err) {
    console.error("publishNews error:", err);
    return { success: false, error: messages.errors.publishNews };
  }
}

export async function updateNews(input: {
  id: string;
  title: string;
  excerpt?: string;
  body: string;
  cover?: string | null;
  images?: string[];
}): Promise<ActionResult<{ newsId: string }>> {
  try {
    if (!(await requireAdminId())) return { success: false, error: messages.errors.adminsOnly };
    const id = input.id.trim();
    if (!id) return { success: false, error: messages.errors.generic };
    const title = input.title.trim();
    const body = input.body.trim();
    const excerpt = (input.excerpt ?? "").trim().slice(0, 280);
    if (!title || !body) return { success: false, error: messages.errors.titleAndTextRequired };

    let cover: string | null = null;
    if (typeof input.cover === "string" && input.cover.trim()) {
      // Keep existing remote/data URLs; only validate new data images.
      if (isDataImage(input.cover)) {
        cover = takeNewsImage(input.cover);
        if (!cover) return { success: false, error: messages.errors.feedbackImages };
      } else {
        cover = input.cover.trim();
      }
    }

    const images: string[] = [];
    for (const item of (input.images ?? []).slice(0, NEWS_IMAGE_MAX)) {
      const raw = item.trim();
      if (!raw) continue;
      if (isDataImage(raw)) {
        const image = takeNewsImage(raw);
        if (!image) return { success: false, error: messages.errors.feedbackImages };
        images.push(image);
      } else {
        images.push(raw);
      }
    }

    const existing = await prisma.news.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) return { success: false, error: messages.errors.generic };

    await prisma.news.update({
      where: { id },
      data: { title, excerpt, body, cover, images },
    });
    await prisma.notification.updateMany({
      where: { newsId: id },
      data: { title, body: excerpt || body.slice(0, 180) },
    });
    return { success: true, newsId: id };
  } catch (err) {
    console.error("updateNews error:", err);
    return { success: false, error: messages.errors.publishNews };
  }
}

export async function deleteNews(
  id: string,
): Promise<ActionResult<object>> {
  try {
    if (!(await requireAdminId())) return { success: false, error: messages.errors.adminsOnly };
    const newsId = id.trim();
    if (!newsId) return { success: false, error: messages.errors.generic };
    await prisma.notification.deleteMany({ where: { newsId } });
    await prisma.news.delete({ where: { id: newsId } });
    return { success: true };
  } catch (err) {
    console.error("deleteNews error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function sendNotification(input: {
  title: string;
  body: string;
}): Promise<ActionResult<object>> {
  try {
    if (!(await requireAdminId())) return { success: false, error: messages.errors.adminsOnly };
    const title = input.title.trim();
    const body = input.body.trim();
    if (!title || !body) return { success: false, error: messages.errors.titleAndTextRequired };
    await notifyEveryone(title, body);
    return { success: true };
  } catch (err) {
    console.error("sendNotification error:", err);
    return { success: false, error: messages.errors.sendNotification };
  }
}

/** Project lifecycle inbox noise (created / ready / copy / import) — hidden + pruned. */
const PROJECT_NOISE_TITLES = new Set([
  "Project created",
  "Carousel ready",
  "Copy created",
  "Import complete",
  "Проект создан",
  "Карусель готова",
  "Копия создана",
  "Импорт завершён",
  "Праект створаны",
  "Карусель гатовая",
  "Копія створана",
  "Імпарт завершаны",
]);

/** One admin broadcast (fan-out rows share title/body/createdAt second). */
export interface AdminNotificationCampaign {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  recipientCount: number;
}

function campaignBucketKey(title: string, body: string, createdAt: Date): string {
  return `${title}\u0000${body}\u0000${createdAt.toISOString().slice(0, 19)}`;
}

export async function listAdminNotificationCampaigns(): Promise<
  ActionResult<{ campaigns: AdminNotificationCampaign[] }>
> {
  try {
    if (!(await requireAdminId())) {
      return { success: false, error: messages.errors.adminsOnly };
    }
    const rows = await prisma.notification.findMany({
      where: {
        newsId: null,
        title: { notIn: Array.from(PROJECT_NOISE_TITLES) },
      },
      orderBy: { createdAt: "desc" },
      take: 2500,
      select: { id: true, title: true, body: true, createdAt: true },
    });

    const groups = new Map<
      string,
      {
        id: string;
        title: string;
        body: string;
        createdAt: Date;
        recipientCount: number;
      }
    >();
    for (const row of rows) {
      const key = campaignBucketKey(row.title, row.body, row.createdAt);
      const existing = groups.get(key);
      if (existing) {
        existing.recipientCount += 1;
        continue;
      }
      groups.set(key, {
        id: row.id,
        title: row.title,
        body: row.body,
        createdAt: row.createdAt,
        recipientCount: 1,
      });
    }

    const campaigns = Array.from(groups.values())
      // Prefer real broadcasts; keep singles so a failed/partial send is still editable.
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 40)
      .map((item) => ({
        id: item.id,
        title: item.title,
        body: item.body,
        createdAt: item.createdAt.toISOString(),
        recipientCount: item.recipientCount,
      }));

    return { success: true, campaigns };
  } catch (err) {
    console.error("listAdminNotificationCampaigns error:", err);
    return { success: false, error: messages.errors.loadNotifications };
  }
}

async function resolveCampaignSeed(id: string) {
  const seed = await prisma.notification.findFirst({
    where: { id, newsId: null },
    select: { id: true, title: true, body: true, createdAt: true },
  });
  if (!seed) return null;
  const start = new Date(seed.createdAt);
  start.setMilliseconds(0);
  const end = new Date(start.getTime() + 1000);
  return { seed, start, end };
}

export async function updateAdminNotificationCampaign(input: {
  id: string;
  title: string;
  body: string;
}): Promise<ActionResult<{ updated: number }>> {
  try {
    if (!(await requireAdminId())) {
      return { success: false, error: messages.errors.adminsOnly };
    }
    const id = input.id.trim();
    const title = input.title.trim();
    const body = input.body.trim();
    if (!id) return { success: false, error: messages.errors.generic };
    if (!title || !body) {
      return { success: false, error: messages.errors.titleAndTextRequired };
    }

    const resolved = await resolveCampaignSeed(id);
    if (!resolved) return { success: false, error: messages.errors.generic };

    const result = await prisma.notification.updateMany({
      where: {
        newsId: null,
        title: resolved.seed.title,
        body: resolved.seed.body,
        createdAt: { gte: resolved.start, lt: resolved.end },
      },
      data: { title, body },
    });
    return { success: true, updated: result.count };
  } catch (err) {
    console.error("updateAdminNotificationCampaign error:", err);
    return { success: false, error: messages.errors.updateNotifications };
  }
}

export async function deleteAdminNotificationCampaign(
  id: string,
): Promise<ActionResult<{ deleted: number }>> {
  try {
    if (!(await requireAdminId())) {
      return { success: false, error: messages.errors.adminsOnly };
    }
    const notificationId = id.trim();
    if (!notificationId) return { success: false, error: messages.errors.generic };

    const resolved = await resolveCampaignSeed(notificationId);
    if (!resolved) return { success: false, error: messages.errors.generic };

    const result = await prisma.notification.deleteMany({
      where: {
        newsId: null,
        title: resolved.seed.title,
        body: resolved.seed.body,
        createdAt: { gte: resolved.start, lt: resolved.end },
      },
    });
    return { success: true, deleted: result.count };
  } catch (err) {
    console.error("deleteAdminNotificationCampaign error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function listMyNotifications(input?: {
  cursor?: string | null;
  take?: number;
}): Promise<
  ActionResult<{
    items: NotificationItem[];
    unread: number;
    nextCursor: string | null;
  }>
> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    await prisma.notification.deleteMany({
      where: {
        userId,
        newsId: null,
        title: { in: [...PROJECT_NOISE_TITLES] },
      },
    });

    const noiseTitles = [...PROJECT_NOISE_TITLES];
    const where = {
      userId,
      NOT: { title: { in: noiseTitles } },
    };

    const take = Math.min(40, Math.max(10, Math.round(input?.take ?? 20)));
    const cursor = input?.cursor?.trim() || null;

    const [rows, unread] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        include: {
          news: {
            select: {
              excerpt: true,
              body: true,
              cover: true,
              images: true,
              author: { select: { name: true, email: true } },
            },
          },
        },
        take: take + 1,
        ...(cursor
          ? {
              cursor: { id: cursor },
              skip: 1,
            }
          : {}),
      }),
      prisma.notification.count({
        where: { ...where, readAt: null },
      }),
    ]);

    const hasMore = rows.length > take;
    const page = hasMore ? rows.slice(0, take) : rows;
    const items = page.map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      href: row.href ?? null,
      createdAt: row.createdAt.toISOString(),
      read: row.readAt != null,
      cover: row.news?.cover ?? null,
      images: row.news?.images ?? [],
      excerpt: row.news?.excerpt || null,
      article: row.news?.body ?? null,
      authorName: row.news ? row.news.author.name || row.news.author.email : null,
    }));
    return {
      success: true,
      items,
      unread,
      nextCursor: hasMore ? (page.at(-1)?.id ?? null) : null,
    };
  } catch (err) {
    console.error("listMyNotifications error:", err);
    return { success: false, error: messages.errors.loadNotifications };
  }
}

export async function deleteNotification(id: string): Promise<ActionResult<object>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    
    await prisma.notification.delete({
      where: { id, userId }, // userId гарантирует, что удаляется только свое уведомление
    });
    return { success: true };
  } catch (err) {
    console.error("deleteNotification error:", err);
    return { success: false, error: "Не удалось удалить уведомление" };
  }
}

export async function toggleNotificationRead(id: string, read: boolean): Promise<ActionResult<object>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    
    await prisma.notification.update({
      where: { id, userId },
      data: { readAt: read ? new Date() : null },
    });
    return { success: true };
  } catch (err) {
    console.error("toggleNotificationRead error:", err);
    return { success: false, error: "Не удалось обновить статус уведомления" };
  }
}

export async function markNotificationsRead(): Promise<ActionResult<object>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    await prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { success: true };
  } catch (err) {
    console.error("markNotificationsRead error:", err);
    return { success: false, error: messages.errors.updateNotifications };
  }
}

export interface AdminUserRow {
  id: string;
  email: string;
  name: string | null;
  role: string;
  unlimitedGenerations: boolean;
  generationsUsedToday: number;
  banned: boolean;
  /** False until the person completes an OAuth sign-in. */
  signedIn: boolean;
  lastSignedInAt: string | null;
  createdAt: string;
}

function toAdminUserRow(row: {
  id: string;
  email: string;
  name: string | null;
  role: string;
  unlimitedGenerations: boolean;
  generationsUsedToday: number;
  bannedAt: Date | null;
  lastSignedInAt: Date | null;
  createdAt: Date;
}): AdminUserRow {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    unlimitedGenerations: row.unlimitedGenerations,
    generationsUsedToday: row.generationsUsedToday,
    banned: row.bannedAt != null,
    signedIn: row.lastSignedInAt != null,
    lastSignedInAt: row.lastSignedInAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listUsers(): Promise<
  ActionResult<{ users: AdminUserRow[] }>
> {
  try {
    if (!(await requireAdminId())) {
      return { success: false, error: messages.errors.adminsOnly };
    }
    const rows = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        unlimitedGenerations: true,
        generationsUsedToday: true,
        bannedAt: true,
        lastSignedInAt: true,
        createdAt: true,
      },
    });
    return {
      success: true,
      users: rows.map(toAdminUserRow),
    };
  } catch (err) {
    console.error("listUsers error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function updateUserFlags(input: {
  userId: string;
  role?: "USER" | "ADMIN";
  unlimitedGenerations?: boolean;
  banned?: boolean;
}): Promise<ActionResult<object>> {
  try {
    const adminId = await requireAdminId();
    if (!adminId) return { success: false, error: messages.errors.adminsOnly };
    if (!input.userId.trim()) {
      return { success: false, error: messages.errors.generic };
    }
    if (input.userId === adminId && input.role === "USER") {
      return { success: false, error: messages.errors.generic };
    }
    if (input.userId === adminId && input.banned === true) {
      return { success: false, error: messages.errors.generic };
    }

    const data: {
      role?: "USER" | "ADMIN";
      unlimitedGenerations?: boolean;
      bannedAt?: Date | null;
    } = {};
    if (input.role === "USER" || input.role === "ADMIN") {
      data.role = input.role;
      if (input.role === "ADMIN" && input.unlimitedGenerations === undefined) {
        data.unlimitedGenerations = true;
      }
    }
    if (typeof input.unlimitedGenerations === "boolean") {
      data.unlimitedGenerations = input.unlimitedGenerations;
    }
    if (typeof input.banned === "boolean") {
      data.bannedAt = input.banned ? new Date() : null;
    }
    if (Object.keys(data).length === 0) {
      return { success: false, error: messages.errors.generic };
    }

    await prisma.user.update({
      where: { id: input.userId },
      data,
    });
    return { success: true };
  } catch (err) {
    console.error("updateUserFlags error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

const adminUserSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  unlimitedGenerations: true,
  generationsUsedToday: true,
  bannedAt: true,
  lastSignedInAt: true,
  createdAt: true,
} as const;

/**
 * Grant access by OAuth email (no password).
 * - New email → pending row; they sign in with any enabled IdP on that email.
 * - Existing email → update role / unlimited (fill empty name if provided).
 */
export async function provisionUser(input: {
  email: string;
  name?: string;
  role?: "USER" | "ADMIN";
}): Promise<ActionResult<{ user: AdminUserRow; created: boolean }>> {
  try {
    if (!(await requireAdminId())) {
      return { success: false, error: messages.errors.adminsOnly };
    }

    const email = normalizeEmail(input.email);
    if (!isValidEmail(email)) {
      return { success: false, error: messages.errors.validEmail };
    }

    const role = input.role === "ADMIN" ? "ADMIN" : "USER";
    const name = input.name?.trim() || null;
    const unlimitedGenerations = role === "ADMIN";

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      const row = await prisma.user.update({
        where: { id: existing.id },
        data: {
          role,
          unlimitedGenerations,
          ...(name && !existing.name ? { name } : {}),
        },
        select: adminUserSelect,
      });
      return { success: true, user: toAdminUserRow(row), created: false };
    }

    const row = await prisma.user.create({
      data: {
        email,
        name,
        role,
        unlimitedGenerations,
      },
      select: adminUserSelect,
    });

    return { success: true, user: toAdminUserRow(row), created: true };
  } catch (err) {
    console.error("provisionUser error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function deleteUser(
  userId: string,
): Promise<ActionResult<object>> {
  try {
    const adminId = await requireAdminId();
    if (!adminId) return { success: false, error: messages.errors.adminsOnly };
    if (!userId.trim()) {
      return { success: false, error: messages.errors.generic };
    }
    if (userId === adminId) {
      return { success: false, error: "You can’t delete your own account here" };
    }

    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!target) {
      return { success: false, error: messages.errors.accountNotFound };
    }

    await prisma.user.delete({ where: { id: userId } });
    return { success: true };
  } catch (err) {
    console.error("deleteUser error:", err);
    return { success: false, error: messages.errors.generic };
  }
}
