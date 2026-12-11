"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/lib/generated/prisma/client";

import { requireUserId } from "@/lib/auth/session";
import { emailIsAdmin } from "@/lib/auth-role";
import { ensureUserOrganization } from "@/actions/organizations";
import {
  isCommunityCategory,
  type CommunityCategory,
  type CommunitySortId,
} from "@/lib/community/categories";
import {
  guessCommunityCategory,
  primaryTextFromSlide,
  suggestListingCopy,
} from "@/lib/community/listing-copy";
import { messages } from "@/lib/messages";
import type { FabricCanvasJSON } from "@/lib/types";
import { StudioNotify } from "@/lib/notifications/push";
import { prisma } from "@/lib/prisma";
import { isPlatformAdmin } from "@/lib/roles";
import { canManageOrgResource } from "@/lib/studio/org-access";
import {
  deriveTemplateTraits,
  type TemplateTraits,
} from "@/lib/community/template-traits";
import { communitySmartSearchWhere } from "@/lib/studio/smart-search";

export type CommunityReviewStatus =
  | "DRAFT"
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export type CommunityProjectListItem = {
  id: string;
  title: string;
  aspectRatio: string;
  thumbnail: string | null;
  category: string | null;
  publishedAt: string | null;
  communityUpdatedAt: string | null;
  slideCount: number;
  authorName: string | null;
  authorImage: string | null;
  authorIsAdmin: boolean;
  updatedByName: string | null;
  communityStatus: CommunityReviewStatus;
  isOwner: boolean;
  likeCount: number;
  liked: boolean;
  bookmarked: boolean;
};

export type CommunityProjectMeta = {
  id: string;
  title: string;
  communityStatus: CommunityReviewStatus;
  category: string | null;
  description: string | null;
  publishedAt: string | null;
  communityUpdatedAt: string | null;
  isPublished: boolean;
};

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

function isAdminUser(user: { role: string; email: string }): boolean {
  return isPlatformAdmin(user.role) || emailIsAdmin(user.email);
}

async function requireUser() {
  const userId = await requireUserId();
  if (!userId) return null;
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, email: true },
  });
}

function communityListSelect(userId: string | null) {
  return {
    id: true,
    title: true,
    aspectRatio: true,
    thumbnail: true,
    communityCategory: true,
    publishedAt: true,
    communityUpdatedAt: true,
    communityStatus: true,
    userId: true,
    user: { select: { name: true, image: true, role: true } },
    communityUpdatedBy: { select: { name: true } },
    _count: { select: { slides: true, likes: true } },
    likes: {
      where: { userId: userId ?? "" },
      select: { id: true },
      take: 1,
    },
    bookmarkedBy: {
      where: { userId: userId ?? "" },
      select: { id: true },
      take: 1,
    },
  } satisfies Prisma.ProjectSelect;
}

type CommunityListRow = Prisma.ProjectGetPayload<{
  select: ReturnType<typeof communityListSelect>;
}>;

function toCommunityListItem(
  row: CommunityListRow,
  userId: string | null,
): CommunityProjectListItem {
  return {
    id: row.id,
    title: row.title,
    aspectRatio: row.aspectRatio,
    thumbnail: row.thumbnail,
    category: row.communityCategory,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    communityUpdatedAt: row.communityUpdatedAt?.toISOString() ?? null,
    slideCount: row._count.slides,
    authorName: row.user.name,
    authorImage: row.user.image,
    authorIsAdmin: isPlatformAdmin(row.user.role),
    updatedByName: row.communityUpdatedBy?.name ?? row.user.name,
    communityStatus: row.communityStatus as CommunityReviewStatus,
    isOwner: Boolean(userId && row.userId === userId),
    likeCount: row._count.likes,
    liked: row.likes.length > 0,
    bookmarked: row.bookmarkedBy.length > 0,
  };
}

function orderByForSort(
  sort: CommunitySortId,
): Prisma.ProjectOrderByWithRelationInput[] {
  switch (sort) {
    case "oldest":
      return [{ publishedAt: "asc" }, { createdAt: "asc" }];
    case "alphabetical":
      return [{ title: "asc" }];
    case "likes":
      return [{ likes: { _count: "desc" } }, { publishedAt: "desc" }];
    case "updated":
      return [{ communityUpdatedAt: "desc" }, { updatedAt: "desc" }];
    case "newest":
    default:
      return [{ publishedAt: "desc" }, { createdAt: "desc" }];
  }
}

export async function listCommunityProjects(options?: {
  search?: string;
  category?: string | "all";
  /** Multi-select categories; when set and non-empty, overrides `category`. */
  categories?: string[];
  aspectRatio?: string | "all";
  sort?: CommunitySortId;
  status?: CommunityReviewStatus | "all";
  mine?: boolean;
  /** Only templates the signed-in user bookmarked (starred). */
  bookmarked?: boolean;
}): Promise<ActionResult<{ projects: CommunityProjectListItem[] }>> {
  try {
    const explicitStatus = options?.status;
    const status = explicitStatus ?? "APPROVED";
    const search = options?.search?.trim();
    const sort = options?.sort ?? "newest";
    const category = options?.category?.trim();
    const categories = (options?.categories ?? [])
      .map((c) => c.trim())
      .filter(isCommunityCategory);
    const aspectRatio = options?.aspectRatio?.trim();
    const user = await requireUser();
    const admin = user ? isAdminUser(user) : false;

    if (options?.bookmarked && !user) {
      return { success: true, projects: [] };
    }

    const where: Prisma.ProjectWhereInput = {
      isPublic: true,
      trashedAt: null,
      ...(options?.mine && user
        ? { userId: user.id }
        : status === "all" && admin
          ? {}
          : explicitStatus == null
            ? { communityStatus: { not: "REJECTED" } }
            : { communityStatus: status === "all" ? "APPROVED" : status }),
    };

    if (search) {
      Object.assign(where, communitySmartSearchWhere(search));
    }

    if (categories.length > 0) {
      where.communityCategory = { in: categories };
    } else if (category && category !== "all" && isCommunityCategory(category)) {
      where.communityCategory = category;
    }

    if (aspectRatio && aspectRatio !== "all") {
      where.aspectRatio = aspectRatio;
    }

    if (options?.bookmarked && user) {
      where.bookmarkedBy = { some: { userId: user.id } };
    }

    const rows = await prisma.project.findMany({
      where,
      orderBy: orderByForSort(sort),
      take: 180,
      select: communityListSelect(user?.id ?? null),
    });

    return {
      success: true,
      projects: rows.map((row) => toCommunityListItem(row, user?.id ?? null)),
    };
  } catch (err) {
    console.error("listCommunityProjects error:", err);
    return { success: false, error: messages.errors.loadCommunity };
  }
}

export async function getProjectCommunityMeta(
  projectId: string,
): Promise<ActionResult<{ meta: CommunityProjectMeta }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!projectId) {
      return { success: false, error: messages.errors.projectIdRequired };
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId },
      select: {
        id: true,
        title: true,
        userId: true,
        organizationId: true,
        communityStatus: true,
        communityCategory: true,
        communityDescription: true,
        publishedAt: true,
        communityUpdatedAt: true,
        isPublic: true,
      },
    });
    if (!project || !(await canManageOrgResource(userId, project))) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const isPublished =
      project.isPublic &&
      (project.communityStatus === "PENDING" ||
        project.communityStatus === "APPROVED");

    return {
      success: true,
      meta: {
        id: project.id,
        title: project.title,
        communityStatus: project.communityStatus as CommunityReviewStatus,
        category: project.communityCategory,
        description: project.communityDescription,
        publishedAt: project.publishedAt?.toISOString() ?? null,
        communityUpdatedAt: project.communityUpdatedAt?.toISOString() ?? null,
        isPublished,
      },
    };
  } catch (err) {
    console.error("getProjectCommunityMeta error:", err);
    return { success: false, error: messages.errors.loadCommunity };
  }
}

export async function publishProjectToCommunity(input: {
  projectId: string;
  category: string;
  title?: string;
  description?: string;
}): Promise<
  ActionResult<{ communityStatus: CommunityReviewStatus; republished: boolean }>
> {
  try {
    const user = await requireUser();
    if (!user) return { success: false, error: messages.errors.signIn };
    const projectId = input.projectId?.trim();
    if (!projectId) {
      return { success: false, error: messages.errors.projectIdRequired };
    }
    if (!isCommunityCategory(input.category)) {
      return { success: false, error: "Pick a category" };
    }

    const title = input.title?.trim().slice(0, 120) || "";
    const description =
      input.description?.replace(/\s+/g, " ").trim().slice(0, 600) || "";
    if (!title) {
      return { success: false, error: "Add a title before publishing" };
    }
    if (!description) {
      return { success: false, error: "Add a description before publishing" };
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId },
      select: {
        id: true,
        userId: true,
        organizationId: true,
        communityStatus: true,
        publishedAt: true,
        isPublic: true,
      },
    });
    if (!project || !(await canManageOrgResource(user.id, project))) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const alreadyLive =
      project.isPublic &&
      (project.communityStatus === "PENDING" ||
        project.communityStatus === "APPROVED");

    const now = new Date();
    // First publish / rejected → review queue (admins auto-approve).
    // Republish of an approved listing stays approved and just refreshes content.
    const communityStatus: CommunityReviewStatus = isAdminUser(user)
      ? "APPROVED"
      : alreadyLive && project.communityStatus === "APPROVED"
        ? "APPROVED"
        : "PENDING";

    await prisma.project.update({
      where: { id: projectId },
      data: {
        title,
        isPublic: true,
        communityCategory: input.category as CommunityCategory,
        communityDescription: description,
        communityStatus,
        publishedAt: project.publishedAt ?? now,
        communityUpdatedAt: now,
        communityUpdatedById: user.id,
      },
    });

    StudioNotify.voidPush(
      user.id,
      alreadyLive ? "republished" : "published",
      { projectId, title },
    );

    revalidatePath("/studio/browse");
    return { success: true, communityStatus, republished: alreadyLive };
  } catch (err) {
    console.error("publishProjectToCommunity error:", err);
    return { success: false, error: messages.errors.publishCommunity };
  }
}

export async function unpublishProject(
  projectId: string,
): Promise<ActionResult<object>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const project = await prisma.project.findFirst({
      where: { id: projectId },
      select: { id: true, userId: true, organizationId: true, title: true },
    });
    if (!project || !(await canManageOrgResource(userId, project))) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    await prisma.project.update({
      where: { id: projectId },
      data: {
        isPublic: false,
        publishedAt: null,
        communityUpdatedAt: null,
        communityUpdatedById: null,
        communityStatus: "DRAFT",
      },
    });

    StudioNotify.voidPush(userId, "unpublished", {
      projectId,
      title: project.title,
    });

    revalidatePath("/studio/browse");
    return { success: true };
  } catch (err) {
    console.error("unpublishProject error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function setCommunityReviewStatus(
  projectId: string,
  status: Exclude<CommunityReviewStatus, "DRAFT">,
): Promise<ActionResult<object>> {
  try {
    const user = await requireUser();
    if (!user || !isAdminUser(user)) {
      return { success: false, error: messages.errors.unauthorized };
    }

    await prisma.project.update({
      where: { id: projectId },
      data: {
        communityStatus: status,
        ...(status === "APPROVED"
          ? { isPublic: true, publishedAt: new Date() }
          : {}),
        ...(status === "REJECTED" ? { isPublic: false } : {}),
      },
    });

    revalidatePath("/studio/browse");
    revalidatePath("/admin");
    return { success: true };
  } catch (err) {
    console.error("setCommunityReviewStatus error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

/** Admin: take a project off Community (keeps the owner's draft). */
export async function adminRemoveCommunityProject(
  projectId: string,
): Promise<ActionResult<object>> {
  try {
    const user = await requireUser();
    if (!user || !isAdminUser(user)) {
      return { success: false, error: messages.errors.unauthorized };
    }
    const id = projectId.trim();
    if (!id) return { success: false, error: messages.errors.projectIdRequired };

    const project = await prisma.project.findFirst({
      where: { id, trashedAt: null },
      select: { id: true },
    });
    if (!project) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    await prisma.project.update({
      where: { id },
      data: {
        isPublic: false,
        publishedAt: null,
        communityUpdatedAt: null,
        communityUpdatedById: null,
        communityStatus: "DRAFT",
      },
    });

    revalidatePath("/studio/browse");
    revalidatePath("/admin");
    revalidatePath(`/view/${id}`);
    return { success: true };
  } catch (err) {
    console.error("adminRemoveCommunityProject error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export type CommunityPreview = {
  id: string;
  title: string;
  aspectRatio: string;
  category: string | null;
  description: string | null;
  slideCount: number;
  authorId: string;
  authorName: string | null;
  authorImage: string | null;
  authorIsAdmin: boolean;
  updatedByName: string | null;
  publishedAt: string | null;
  communityUpdatedAt: string | null;
  isOwner: boolean;
  likeCount: number;
  liked: boolean;
  bookmarked: boolean;
  slides: Array<string | null>;
  /** Derived Style / Palette / Fonts / Best for (no extra publish fields). */
  traits: TemplateTraits;
};

/** Suggested templates for the preview dialog — always filled when community has items. */
export async function listRelatedCommunityProjects(input: {
  projectId: string;
  category?: string | null;
  title?: string | null;
  slideCount?: number | null;
  aspectRatio?: string | null;
  publishedAt?: string | null;
  take?: number;
}): Promise<ActionResult<{ projects: CommunityProjectListItem[] }>> {
  try {
    const projectId = input.projectId?.trim();
    if (!projectId) {
      return { success: false, error: messages.errors.projectIdRequired };
    }

    const take = Math.min(12, Math.max(1, Math.round(input.take ?? 8)));
    const user = await requireUser();
    const { rankRelatedTemplates } = await import(
      "@/lib/community/related-templates"
    );

    // Pull a wide pool (any category), then rank by slides / title / date / likes.
    const poolTake = Math.min(80, Math.max(take * 6, 36));
    const rows = await prisma.project.findMany({
      where: {
        id: { not: projectId },
        isPublic: true,
        trashedAt: null,
        communityStatus: "APPROVED",
      },
      orderBy: [
        { likes: { _count: "desc" } },
        { publishedAt: "desc" },
        { createdAt: "desc" },
      ],
      take: poolTake,
      select: communityListSelect(user?.id ?? null),
    });

    const mapped = rows.map((row) => toCommunityListItem(row, user?.id ?? null));
    const ranked = rankRelatedTemplates(
      mapped.map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        slideCount: item.slideCount,
        aspectRatio: item.aspectRatio,
        publishedAt: item.publishedAt,
        likeCount: item.likeCount,
      })),
      {
        title: input.title,
        category: input.category,
        slideCount: input.slideCount,
        aspectRatio: input.aspectRatio,
        publishedAt: input.publishedAt,
      },
      take,
    );
    const byId = new Map(mapped.map((item) => [item.id, item]));
    const projects = ranked
      .map((item) => byId.get(item.id))
      .filter((item): item is CommunityProjectListItem => Boolean(item));

    return { success: true, projects };
  } catch (err) {
    console.error("listRelatedCommunityProjects error:", err);
    return { success: false, error: messages.errors.loadCommunity };
  }
}

/** Public approved community project for the preview dialog. */
export async function getCommunityPreview(
  projectId: string,
): Promise<ActionResult<{ preview: CommunityPreview }>> {
  try {
    if (!projectId) {
      return { success: false, error: messages.errors.projectIdRequired };
    }

    const userId = await requireUserId();

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        isPublic: true,
        trashedAt: null,
        communityStatus: "APPROVED",
      },
      select: {
        id: true,
        title: true,
        aspectRatio: true,
        thumbnail: true,
        canvasJSON: true,
        communityCategory: true,
        communityDescription: true,
        publishedAt: true,
        communityUpdatedAt: true,
        userId: true,
        user: { select: { name: true, image: true, role: true } },
        communityUpdatedBy: { select: { name: true } },
        _count: { select: { likes: true, slides: true } },
        likes: {
          where: { userId: userId ?? "" },
          select: { id: true },
          take: 1,
        },
        bookmarkedBy: {
          where: { userId: userId ?? "" },
          select: { id: true },
          take: 1,
        },
        slides: {
          orderBy: { order: "asc" },
          select: { thumbnail: true },
        },
      },
    });

    if (!project) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const slides =
      project.slides.length > 0
        ? project.slides.map((slide) => slide.thumbnail)
        : [project.thumbnail];

    const traits = deriveTemplateTraits({
      title: project.title,
      category: project.communityCategory,
      description: project.communityDescription,
      canvasJSON: project.canvasJSON,
      slides:
        project.canvasJSON && typeof project.canvasJSON === "object"
          ? [project.canvasJSON as FabricCanvasJSON]
          : undefined,
    });

    return {
      success: true,
      preview: {
        id: project.id,
        title: project.title,
        aspectRatio: project.aspectRatio,
        category: project.communityCategory,
        description: project.communityDescription,
        slideCount: project._count.slides || slides.length,
        authorId: project.userId,
        authorName: project.user.name,
        authorImage: project.user.image,
        authorIsAdmin: isPlatformAdmin(project.user.role),
        updatedByName: project.communityUpdatedBy?.name ?? project.user.name,
        publishedAt: project.publishedAt?.toISOString() ?? null,
        communityUpdatedAt: project.communityUpdatedAt?.toISOString() ?? null,
        isOwner: Boolean(userId && project.userId === userId),
        likeCount: project._count.likes,
        liked: project.likes.length > 0,
        bookmarked: project.bookmarkedBy.length > 0,
        slides,
        traits,
      },
    };
  } catch (err) {
    console.error("getCommunityPreview error:", err);
    return { success: false, error: messages.errors.loadCommunity };
  }
}

/** Clone a public approved community project into the caller's workspace. */
export async function cloneCommunityProject(
  projectId: string,
): Promise<ActionResult<{ projectId: string }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        isPublic: true,
        trashedAt: null,
        communityStatus: "APPROVED",
      },
      include: { slides: { orderBy: { order: "asc" } } },
    });
    if (!project) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const org = await ensureUserOrganization();
    const organizationId = org.success
      ? org.organization.id
      : project.organizationId;

    const copy = await prisma.project.create({
      data: {
        title: `${project.title} copy`,
        aspectRatio: project.aspectRatio,
        width: project.width,
        height: project.height,
        canvasJSON: project.canvasJSON as Prisma.InputJsonValue,
        thumbnail: project.thumbnail,
        isPublic: false,
        communityStatus: "DRAFT",
        communityCategory: project.communityCategory,
        communityDescription: project.communityDescription,
        userId,
        organizationId,
        slides: {
          create: project.slides.map((slide) => ({
            order: slide.order,
            canvasJSON: slide.canvasJSON as Prisma.InputJsonValue,
            thumbnail: slide.thumbnail,
          })),
        },
      },
      select: { id: true },
    });

    revalidatePath("/");
    return { success: true, projectId: copy.id };
  } catch (err) {
    console.error("cloneCommunityProject error:", err);
    return { success: false, error: messages.errors.duplicateProject };
  }
}

/** Fill an empty community description and category from the generated slides. */
export async function autofillCommunityListing(
  projectId: string,
): Promise<ActionResult<object>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const id = projectId.trim();
    if (!id) return { success: false, error: messages.errors.projectIdRequired };

    const project = await prisma.project.findFirst({
      where: { id, userId, trashedAt: null },
      select: {
        id: true,
        title: true,
        communityCategory: true,
        communityDescription: true,
        slides: { orderBy: { order: "asc" }, select: { canvasJSON: true } },
      },
    });
    if (!project) return { success: false, error: messages.errors.projectNotFound };

    const slides = project.slides.map((slide) => ({
      canvasJSON: slide.canvasJSON as FabricCanvasJSON,
    }));
    const copy = suggestListingCopy({ title: project.title, slides });
    const blob = [
      project.title,
      copy.description,
      ...slides.map((slide) => primaryTextFromSlide(slide.canvasJSON)),
    ].join("\n");
    const guessed = guessCommunityCategory(blob);

    const data: Prisma.ProjectUpdateInput = {};
    if (!project.communityDescription?.trim() && copy.description) {
      data.communityDescription = copy.description;
    }
    if (!project.communityCategory && guessed) {
      data.communityCategory = guessed;
    }
    if (Object.keys(data).length > 0) {
      await prisma.project.update({ where: { id: project.id }, data });
    }
    return { success: true };
  } catch (err) {
    console.error("autofillCommunityListing error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

/** Approved templates by one public author. */
export async function listAuthorCommunityProjects(
  authorId: string,
): Promise<
  ActionResult<{
    projects: CommunityProjectListItem[];
    authorName: string | null;
    authorImage: string | null;
    authorIsAdmin: boolean;
  }>
> {
  try {
    const id = authorId.trim();
    if (!id) return { success: false, error: messages.errors.projectIdRequired };
    const user = await requireUser();
    const author = await prisma.user.findUnique({
      where: { id },
      select: { name: true, image: true, role: true },
    });
    if (!author) return { success: false, error: messages.errors.projectNotFound };

    const rows = await prisma.project.findMany({
      where: {
        userId: id,
        isPublic: true,
        trashedAt: null,
        communityStatus: "APPROVED",
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 24,
      select: communityListSelect(user?.id ?? null),
    });

    return {
      success: true,
      authorName: author.name,
      authorImage: author.image,
      authorIsAdmin: isPlatformAdmin(author.role),
      projects: rows.map((row) => toCommunityListItem(row, user?.id ?? null)),
    };
  } catch (err) {
    console.error("listAuthorCommunityProjects error:", err);
    return { success: false, error: messages.errors.loadCommunity };
  }
}

/** Toggle the signed-in user's like. One row per user and template. */
export async function toggleCommunityLike(
  projectId: string,
): Promise<ActionResult<{ liked: boolean; likeCount: number }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const id = projectId.trim();
    if (!id) return { success: false, error: messages.errors.projectIdRequired };

    const project = await prisma.project.findFirst({
      where: {
        id,
        isPublic: true,
        trashedAt: null,
        communityStatus: "APPROVED",
      },
      select: { id: true },
    });
    if (!project) return { success: false, error: messages.errors.projectNotFound };

    const where = { userId_projectId: { userId, projectId: id } };
    const existing = await prisma.liked.findUnique({
      where,
      select: { id: true },
    });
    if (existing) {
      await prisma.liked.delete({ where: { id: existing.id } });
    } else {
      try {
        await prisma.liked.create({ data: { userId, projectId: id } });
      } catch (err) {
        if (
          !(err instanceof Prisma.PrismaClientKnownRequestError) ||
          err.code !== "P2002"
        ) {
          throw err;
        }
      }
    }

    const [likeCount, mine] = await Promise.all([
      prisma.liked.count({ where: { projectId: id } }),
      prisma.liked.findUnique({ where, select: { id: true } }),
    ]);
    return { success: true, liked: Boolean(mine), likeCount };
  } catch (err) {
    console.error("toggleCommunityLike error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

/** Toggle the signed-in user's bookmark. One row per user and template. */
export async function toggleCommunityBookmark(
  projectId: string,
): Promise<ActionResult<{ bookmarked: boolean }>> {
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const id = projectId.trim();
    if (!id) return { success: false, error: messages.errors.projectIdRequired };

    const project = await prisma.project.findFirst({
      where: {
        id,
        isPublic: true,
        trashedAt: null,
        communityStatus: "APPROVED",
      },
      select: { id: true },
    });
    if (!project) {
      return { success: false, error: messages.errors.projectNotFound };
    }

    const where = { userId_projectId: { userId, projectId: id } };
    const existing = await prisma.bookmarked.findUnique({
      where,
      select: { id: true },
    });
    if (existing) {
      await prisma.bookmarked.delete({ where: { id: existing.id } });
      return { success: true, bookmarked: false };
    }

    try {
      await prisma.bookmarked.create({ data: { userId, projectId: id } });
    } catch (err) {
      if (
        !(err instanceof Prisma.PrismaClientKnownRequestError) ||
        err.code !== "P2002"
      ) {
        throw err;
      }
    }

    return { success: true, bookmarked: true };
  } catch (err) {
    console.error("toggleCommunityBookmark error:", err);
    return { success: false, error: messages.errors.generic };
  }
}
