export const BLOG_POST_SLUGS = [
  "new-image-models",
  "brand-kit",
  "export-formats",
] as const;

export type BlogPostSlug = (typeof BLOG_POST_SLUGS)[number];

export type BlogPostMeta = {
  slug: BlogPostSlug;
  date: string;
  dateLabel: string;
  heroTone: string;
};

/** Static post meta (copy lives in messages under `blog.posts.<slug>`). */
export const BLOG_POSTS: BlogPostMeta[] = [
  {
    slug: "new-image-models",
    date: "2026-05-06",
    dateLabel: "MAY 6, 2026",
    heroTone: "bg-[#e8e9ec] dark:bg-muted/60",
  },
  {
    slug: "brand-kit",
    date: "2026-04-18",
    dateLabel: "APR 18, 2026",
    heroTone: "bg-[#dfe8f5] dark:bg-muted/60",
  },
  {
    slug: "export-formats",
    date: "2026-03-22",
    dateLabel: "MAR 22, 2026",
    heroTone: "bg-[#e6e3dc] dark:bg-muted/60",
  },
];

export function getBlogPost(slug: string): BlogPostMeta | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
