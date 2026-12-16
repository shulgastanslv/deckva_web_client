"use client";

import { useEffect, useState } from "react";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";

import {
  deleteAdminNotificationCampaign,
  deleteNews,
  listAdminNotificationCampaigns,
  listNews,
  publishNews,
  sendNotification,
  updateAdminNotificationCampaign,
  updateNews,
  type AdminNotificationCampaign,
  type NewsItem,
} from "@/actions/admin";
import { listFeedbacks, type FeedbackItem } from "@/actions/feedback";
import {
  AdminShell,
  type AdminSection,
} from "@/components/admin/admin-shell";
import { AdminAnalytics } from "@/components/admin/admin-analytics";
import { AdminCommunity } from "@/components/admin/admin-community";
import { AdminReports } from "@/components/admin/admin-reports";
import { AdminUsers } from "@/components/admin/admin-users";
import { MarkdownEditor } from "@/components/admin/markdown-editor";
import { MarkdownBody } from "@/components/chat/markdown-body";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { compressImageFile } from "@/lib/image/file-to-data-url";
import { cn } from "@/lib/utils";

function NotifyForm({
  editing,
  onCancelEdit,
  onSend,
  onUpdate,
}: {
  editing: AdminNotificationCampaign | null;
  onCancelEdit: () => void;
  onSend: (title: string, body: string) => Promise<string | null>;
  onUpdate: (
    id: string,
    title: string,
    body: string,
  ) => Promise<string | null>;
}) {
  const [heading, setHeading] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!editing) {
      setHeading("");
      setBody("");
      setMessage(null);
      return;
    }
    setHeading(editing.title);
    setBody(editing.body);
    setMessage(null);
  }, [editing]);

  return (
    <form
      className="flex w-full max-w-[560px] flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        setMessage(null);
        const job = editing
          ? onUpdate(editing.id, heading, body)
          : onSend(heading, body);
        void job
          .then((error) => {
            setMessage(error ?? (editing ? "Saved" : "Sent"));
            if (!error) {
              setHeading("");
              setBody("");
              if (editing) onCancelEdit();
            }
          })
          .finally(() => setBusy(false));
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-semibold tracking-tight text-foreground">
            {editing ? "Edit notification" : "Send notification"}
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {editing
              ? "Updates this broadcast for every recipient."
              : "Shows up in the bell. Not saved as news."}
          </p>
        </div>
        {editing ? (
          <Button
            type="button"
            variant="ghost"
            className="shrink-0 rounded-md px-3 text-[13px] font-normal"
            onClick={() => {
              onCancelEdit();
              setHeading("");
              setBody("");
              setMessage(null);
            }}
          >
            Cancel
          </Button>
        ) : null}
      </div>
      <Input
        value={heading}
        onChange={(event) => setHeading(event.target.value)}
        placeholder="Title"
        className="rounded-md border-none bg-muted/40 px-3.5 shadow-none"
        required
      />
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="Message"
        required
        rows={5}
        className="w-full resize-y rounded-md bg-muted/40 px-3.5 py-3 text-[13px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/20"
      />
      <div className="flex items-center gap-3">
        <Button
          type="submit"
          disabled={busy}
          className="rounded-md px-3.5 text-[13px] font-medium"
        >
          {busy ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : editing ? (
            "Save"
          ) : (
            "Send"
          )}
        </Button>
        {message ? (
          <span className="text-[13px] text-muted-foreground">{message}</span>
        ) : null}
      </div>
    </form>
  );
}

const NEWS_IMAGE_LIMIT = 8;

type NewsDraft = {
  title: string;
  excerpt: string;
  body: string;
  cover: string | null;
  images: string[];
};

function NewsForm({
  editing,
  onCancelEdit,
  onPublish,
  onUpdate,
}: {
  editing: NewsItem | null;
  onCancelEdit: () => void;
  onPublish: (input: NewsDraft) => Promise<string | null>;
  onUpdate: (id: string, input: NewsDraft) => Promise<string | null>;
}) {
  const [heading, setHeading] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [cover, setCover] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!editing) {
      setHeading("");
      setExcerpt("");
      setBody("");
      setCover(null);
      setImages([]);
      setMessage(null);
      return;
    }
    setHeading(editing.title);
    setExcerpt(editing.excerpt ?? "");
    setBody(editing.body);
    setCover(editing.cover);
    setImages(editing.images ?? []);
    setMessage(null);
  }, [editing]);

  const addImages = (files: FileList | null) => {
    const list = Array.from(files ?? []);
    if (list.length === 0) return;
    void Promise.all(list.map((file) => compressImageFile(file))).then((next) => {
      setImages((current) => [...current, ...next].slice(0, NEWS_IMAGE_LIMIT));
    });
  };

  const reset = () => {
    setHeading("");
    setExcerpt("");
    setBody("");
    setCover(null);
    setImages([]);
  };

  return (
    <form
      className="flex w-full max-w-[720px] flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        setMessage(null);
        const draft: NewsDraft = {
          title: heading,
          excerpt,
          body,
          cover,
          images,
        };
        const job = editing
          ? onUpdate(editing.id, draft)
          : onPublish(draft);
        void job
          .then((error) => {
            setMessage(error ?? (editing ? "Saved" : "Published"));
            if (!error) {
              reset();
              if (editing) onCancelEdit();
            }
          })
          .finally(() => setBusy(false));
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-semibold tracking-tight text-foreground">
            {editing ? "Edit news" : "Publish news"}
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {editing
              ? "Update the post. Readers see Markdown as formatted text."
              : "Write in Markdown. Saved as a post and sent as a notification."}
          </p>
        </div>
        {editing ? (
          <Button
            type="button"
            variant="ghost"
            className="shrink-0 rounded-md px-3 text-[13px] font-normal"
            onClick={() => {
              onCancelEdit();
              reset();
              setMessage(null);
            }}
          >
            Cancel
          </Button>
        ) : null}
      </div>
      <Input
        value={heading}
        onChange={(event) => setHeading(event.target.value)}
        placeholder="Title"
        className="rounded-md border-none bg-muted/40 px-3.5 shadow-none"
        required
      />
      <Input
        value={excerpt}
        onChange={(event) => setExcerpt(event.target.value)}
        placeholder="Lead (short preview in the inbox)"
        className="rounded-md border-none bg-muted/40 px-3.5 shadow-none"
      />
      <MarkdownEditor
        value={body}
        onChange={setBody}
        placeholder={"# Heading\n\nBody in **Markdown**…"}
        required
        rows={14}
      />
      <div className="flex flex-wrap gap-2">
        <label className="inline-flex h-9 cursor-pointer items-center rounded-md bg-muted/40 px-3.5 text-[13px] text-foreground">
          Cover
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              void compressImageFile(file).then(setCover);
            }}
          />
        </label>
        <label className="inline-flex h-9 cursor-pointer items-center rounded-md bg-muted/40 px-3.5 text-[13px] text-foreground">
          Images
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(event) => {
              addImages(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
      </div>
      {cover ? (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt="" className="h-32 w-full rounded-md object-cover" />
          <button
            type="button"
            onClick={() => setCover(null)}
            className="absolute top-2 right-2 rounded-md bg-background/90 px-2 py-1 text-[12px] text-foreground"
          >
            Remove cover
          </button>
        </div>
      ) : null}
      {images.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {images.map((src, index) => (
            <button
              key={`${index}-${src.slice(0, 32)}`}
              type="button"
              onClick={() => setImages((current) => current.filter((_, i) => i !== index))}
              className="relative size-16 overflow-hidden rounded-md bg-muted/40"
              title="Remove"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={busy} className="rounded-md px-3.5 text-[13px] font-medium">
          {busy ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : editing ? (
            "Save"
          ) : (
            "Publish"
          )}
        </Button>
        {message ? <span className="text-[13px] text-muted-foreground">{message}</span> : null}
      </div>
    </form>
  );
}

function FeedList({
  empty,
  children,
}: {
  empty: boolean;
  children: React.ReactNode;
}) {
  if (empty) {
    return (
      <p className="py-10 text-center text-[13px] text-muted-foreground">
        Nothing here yet.
      </p>
    );
  }
  return <ul className="flex w-full max-w-[720px] flex-col gap-2">{children}</ul>;
}

export function AdminPanel({ email }: { email: string }) {
  const [section, setSection] = useState<AdminSection>("analytics");
  const [news, setNews] = useState<NewsItem[]>([]);
  const [campaigns, setCampaigns] = useState<AdminNotificationCampaign[]>([]);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [editingCampaign, setEditingCampaign] =
    useState<AdminNotificationCampaign | null>(null);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const reload = async () => {
    setLoading(true);
    try {
      const [newsRes, feedbackRes, campaignRes] = await Promise.all([
        listNews(),
        listFeedbacks(),
        listAdminNotificationCampaigns(),
      ]);
      if (newsRes.success) setNews(newsRes.news);
      if (feedbackRes.success) setFeedbacks(feedbackRes.items);
      if (campaignRes.success) setCampaigns(campaignRes.campaigns);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reload();
  }, []);


  return (
    <AdminShell
      email={email}
      section={section}
      onSectionChange={(next) => {
        setSection(next);
        if (next !== "news") setEditingNews(null);
        if (next !== "notify") setEditingCampaign(null);
      }}
    >
    
      <div className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-[max(4rem,env(safe-area-inset-bottom))] sm:px-6 md:px-8">
        {section === "analytics" ? <AdminAnalytics /> : null}

        {section === "community" ? <AdminCommunity /> : null}

        {section === "users" ? <AdminUsers /> : null}

        {section === "notify" ? (
          <div className="space-y-10 pt-4">
            <NotifyForm
              editing={editingCampaign}
              onCancelEdit={() => setEditingCampaign(null)}
              onSend={async (title, body) => {
                const res = await sendNotification({ title, body });
                if (!res.success) return "Failed to send";
                await reload();
                return null;
              }}
              onUpdate={async (id, title, body) => {
                const res = await updateAdminNotificationCampaign({
                  id,
                  title,
                  body,
                });
                if (!res.success) return "Failed to save";
                await reload();
                return null;
              }}
            />
            <section>
              <h3 className="mb-3 text-[13px] font-semibold text-foreground">
                Recent broadcasts
              </h3>
              {loading && campaigns.length === 0 ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="size-4 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <FeedList empty={campaigns.length === 0}>
                  {campaigns.map((item) => (
                    <li
                      key={item.id}
                      className={cn(
                        "rounded-2xl bg-muted/50 px-4 py-3.5",
                        editingCampaign?.id === item.id &&
                          "ring-1 ring-foreground/20",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-foreground">
                            {item.title}
                          </p>
                          <time className="mt-0.5 block text-[11px] text-muted-foreground">
                            {new Date(item.createdAt).toLocaleString()}
                            {` · ${item.recipientCount} recipients`}
                          </time>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="rounded-md px-2.5 text-[12px] font-normal"
                            onClick={() => {
                              setEditingCampaign(item);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={busyId === item.id}
                            className="rounded-md px-2.5 text-[12px] font-normal text-destructive hover:text-destructive"
                            onClick={() => {
                              if (
                                !window.confirm(
                                  `Delete “${item.title}” for all recipients?`,
                                )
                              ) {
                                return;
                              }
                              setBusyId(item.id);
                              void deleteAdminNotificationCampaign(item.id)
                                .then(async (res) => {
                                  if (!res.success) return;
                                  if (editingCampaign?.id === item.id) {
                                    setEditingCampaign(null);
                                  }
                                  await reload();
                                })
                                .finally(() => setBusyId(null));
                            }}
                          >
                            {busyId === item.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              "Delete"
                            )}
                          </Button>
                        </div>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                    </li>
                  ))}
                </FeedList>
              )}
            </section>
          </div>
        ) : null}

        {section === "reports" ? <AdminReports /> : null}

        {section === "news" ? (
          <div className="space-y-10 pt-4">
            <NewsForm
              editing={editingNews}
              onCancelEdit={() => setEditingNews(null)}
              onPublish={async (input) => {
                const res = await publishNews(input);
                if (!res.success) return "Failed to publish";
                await reload();
                return null;
              }}
              onUpdate={async (id, input) => {
                const res = await updateNews({ id, ...input });
                if (!res.success) return "Failed to save";
                await reload();
                return null;
              }}
            />
            <section>
              <h3 className="mb-3 text-[13px] font-semibold text-foreground">
                Recent
              </h3>
              {loading && news.length === 0 ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="size-4 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <FeedList empty={news.length === 0}>
                  {news.map((item) => (
                    <li
                      key={item.id}
                      className={cn(
                        "rounded-2xl bg-muted/50 px-4 py-3.5",
                        editingNews?.id === item.id && "ring-1 ring-foreground/20",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-foreground">
                            {item.title}
                          </p>
                          <time className="mt-0.5 block text-[11px] text-muted-foreground">
                            {new Date(item.createdAt).toLocaleString()}
                            {item.authorName ? ` · ${item.authorName}` : ""}
                          </time>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="rounded-md px-2.5 text-[12px] font-normal"
                            onClick={() => {
                              setEditingNews(item);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={busyId === item.id}
                            className="rounded-md px-2.5 text-[12px] font-normal text-destructive hover:text-destructive"
                            onClick={() => {
                              if (!window.confirm(`Delete “${item.title}”?`)) return;
                              setBusyId(item.id);
                              void deleteNews(item.id)
                                .then(async (res) => {
                                  if (!res.success) return;
                                  if (editingNews?.id === item.id) setEditingNews(null);
                                  await reload();
                                })
                                .finally(() => setBusyId(null));
                            }}
                          >
                            {busyId === item.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              "Delete"
                            )}
                          </Button>
                        </div>
                      </div>
                      {item.excerpt ? (
                        <p className="mt-2 text-[13px] text-muted-foreground">
                          {item.excerpt}
                        </p>
                      ) : null}
                      {item.cover || item.images.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {item.cover ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.cover}
                              alt=""
                              className="h-16 w-28 rounded-md object-cover"
                            />
                          ) : null}
                          {item.images.map((src, index) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={`${item.id}-${index}`}
                              src={src}
                              alt=""
                              className="size-16 rounded-md object-cover"
                            />
                          ))}
                        </div>
                      ) : null}
                      <div className="mt-3 max-h-48 overflow-y-auto rounded-md bg-background/40 px-3 py-2">
                        <MarkdownBody
                          source={item.body}
                          className="text-[13px] [&_h1]:text-base [&_h2]:text-[15px]"
                        />
                      </div>
                    </li>
                  ))}
                </FeedList>
              )}
            </section>
          </div>
        ) : null}

        {section === "feedback" ? (
          <div className="pt-4">
            {loading && feedbacks.length === 0 ? (
              <div className="flex justify-center py-10">
                <Loader2 className="size-4 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <FeedList empty={feedbacks.length === 0}>
                {feedbacks.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-2xl bg-muted/50 px-4 py-3.5"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-[14px] font-semibold text-foreground">
                        {item.userName ?? item.userEmail}
                      </p>
                      <time className="shrink-0 text-[11px] text-muted-foreground">
                        {new Date(item.createdAt).toLocaleString()}
                      </time>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {item.userEmail}
                    </p>
                    {item.sentiment ? (
                      <p className="mt-2 text-[12px] text-foreground">{item.sentiment === "LIKE" ? "Like" : "Dislike"}</p>
                    ) : null}
                    <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-muted-foreground">
                      {item.message}
                    </p>
                    {item.images.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.images.map((src, index) => (
                          <a
                            key={`${item.id}-${index}`}
                            href={src}
                            target="_blank"
                            rel="noreferrer"
                            className={cn(
                              "block size-16 overflow-hidden rounded-xl bg-muted",
                            )}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={src}
                              alt=""
                              className="size-full object-cover"
                            />
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </li>
                ))}
              </FeedList>
            )}
          </div>
        ) : null}
      </div>
    </AdminShell>
  );
}
