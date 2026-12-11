/** Community templates with more than this many likes show a Top badge. */
export const TOP_TEMPLATE_LIKE_THRESHOLD = 10;

export function isTopTemplate(likeCount: number): boolean {
  return likeCount > TOP_TEMPLATE_LIKE_THRESHOLD;
}
