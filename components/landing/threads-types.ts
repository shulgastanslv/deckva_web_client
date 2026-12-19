export type ThreadsReplyData = {
  id?: string;
  author: string;
  avatar?: string;
  time?: string;
  text: string;
  likes?: number | string;
  replies?: number | string;
  liked?: boolean;
  isAuthor?: boolean;
  showFollow?: boolean;
  showTranslate?: boolean;
  children?: ThreadsReplyData[];
};

/**
 * One post in the Threads feed.
 *
 * ```ts
 * post({
 *   author: "mira",
 *   text: "Карусели, готовые к публикации.",
 *   media: frames(...THREADS_CAROUSELS.product),
 *   likes: 214,
 *   replies: 31,
 * })
 * ```
 */
export type ThreadsPostData = {
  id?: string;
  author: string;
  avatar?: string;
  verified?: boolean;
  time?: string;
  topic?: string;
  text: string;
  showTranslate?: boolean;
  media?: string[];
  likes?: number | string;
  replies?: number | string;
  reposts?: number | string;
  liked?: boolean;
  insights?: boolean;
  comments?: ThreadsReplyData[];
};
