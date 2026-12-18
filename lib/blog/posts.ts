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
  coverImage: string;
  coverAlt: string;
};

/** Static post meta (copy lives in messages under `blog.posts.<slug>`). */
export const BLOG_POSTS: BlogPostMeta[] = [
  {
    slug: "new-image-models",
    date: "2026-05-06",
    dateLabel: "MAY 6, 2026",
    coverImage:
      "https://images.unsplash.com/photo-1704813118761-f47d521b7e10?w=2400&auto=format&fit=crop&q=85&ixlib=rb-4.1.0",
    coverAlt: "Abstract brushstroke painting in red, yellow, and green",
  },
  {
    slug: "brand-kit",
    date: "2026-04-18",
    dateLabel: "APR 18, 2026",
    coverImage: "/blog/cover-2.jpg",
    coverAlt: "Low-angle portrait in red against blue sky",
  },
  {
    slug: "export-formats",
    date: "2026-03-22",
    dateLabel: "MAR 22, 2026",
    coverImage: "/blog/cover-3.jpg",
    coverAlt: "Streetwear duo looking down against blue sky",
  },
];

export function getBlogPost(slug: string): BlogPostMeta | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
