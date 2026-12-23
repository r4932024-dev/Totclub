"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import type { Comment } from "@/lib/types";
import { cn, levelOf, timeAgo, topicScore } from "@/lib/utils";
import { UserAvatar } from "@/components/Avatar";
import { Sheet } from "@/components/Sheet";
import { IconClose, IconReply, IconSend, IconTrash } from "@/components/Icons";

const MAX = 500;

export function TopicCommentsSheet() {
  const { sheet, closeSheet, state, me, userById, channelById, addComment, deleteComment, openSheet } =
    useStore();
  const topicId = sheet?.name === "comments" ? sheet.topicId : null;
  const topic = useMemo(() => state.topics.find((t) => t.id === topicId) ?? null, [state.topics, topicId]);
  const channel = topic ? channelById.get(topic.channelId) : undefined;
  const author = topic ? userById.get(topic.authorId) : undefined;

  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const [justSent, setJustSent] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);

  const comments = useMemo(
    () => state.comments.filter((c) => c.topicId === topicId).sort((a, b) => a.createdAt - b.createdAt),
    [state.comments, topicId],
  );

  useEffect(() => {
    setText("");
    setReplyTo(null);
  }, [topicId]);

  useEffect(() => {
    if (!justSent) return;
    const scroller =
      listRef.current?.closest("[data-sheet-scroll]") ?? listRef.current;
    if (scroller) scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
  }, [justSent]);

  function submit() {
    if (!topic || !text.trim()) return;
    if (!me) {
      openSheet({ name: "signin" });
      return;
    }
    addComment(topic.id, text, replyTo?.id ?? null);
    setText("");
    setReplyTo(null);
    setJustSent(Date.now());
  }

  const roots = comments.filter((c) => !c.replyToId);
  const repliesOf = (id: string) => comments.filter((c) => c.replyToId === id);
  const replyTarget = replyTo ? userById.get(replyTo.authorId) : null;

  return (
    <Sheet
      open={sheet?.name === "comments"}
      onClose={closeSheet}
      size="tall"
      title="Обсуждение"
      subtitle={
        topic
          ? `${comments.length} ${comments.length === 1 ? "реплика" : "реплик"} · канал ${channel ? `#${channel.name}` : "—"}`
          : undefined
      }
      footer={
        topic && (
          <div className="pb-1">
            {replyTo && (
              <div className="mb-2 flex items-center gap-2 rounded-xl border border-iris/35 bg-iris/10 px-3 py-2">
                <IconReply width={14} height={14} className="shrink-0 text-iris" />
                <span className="min-w-0 flex-1 truncate text-[11.5px] text-[#c3bcff]">
                  Ответ для <b>{replyTarget?.nick}</b>: {replyTo.body}
                </span>
                <button
                  onClick={() => setReplyTo(null)}
                  aria-label="Отменить ответ"
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted transition hover:text-cream"
                >
                  <IconClose width={13} height={13} />
                </button>
              </div>
            )}
            <div className="flex items-end gap-2">
              <div className="relative flex-1">
                <textarea
                  value={text}
                  maxLength={MAX}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      submit();
                    }
                  }}
                  rows={1}
                  placeholder={replyTo ? "Твой ответ…" : "Напиши комментарий…"}
                  className="no-scrollbar max-h-28 min-h-[46px] w-full resize-none rounded-full border border-line bg-surface py-3 pl-4 pr-16 text-[14px] leading-snug text-cream outline-none transition placeholder:text-muted/60 focus:border-iris/70 focus:ring-4 focus:ring-iris/15"
                />
                <span
                  className={cn(
                    "pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-[10px] tnum",
                    text.length > MAX - 60 ? "text-flame" : "text-muted/60",
                  )}
                >
                  {text.length}/{MAX}
                </span>
              </div>
              <button
                onClick={submit}
                disabled={!text.trim()}
                aria-label="Отправить"
                className={cn(
                  "grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full transition active:scale-90",
                  text.trim()
                    ? "bg-volt text-ink shadow-[0_10px_26px_-10px_rgba(214,255,75,0.9)]"
                    : "border border-line bg-surface text-muted",
                )}
              >
                <IconSend width={18} height={18} />
              </button>
            </div>
            <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted/70">
              +5 XP за комментарий · +5 XP за ответ
            </p>
          </div>
        )
      }
    >
      {topic && (
        <div ref={listRef} className="space-y-4">
          <div className="rounded-[20px] border border-line bg-surface/60 p-4">
            <div className="flex items-center gap-2.5">
              <UserAvatar user={author} size={34} withLevel />
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-bold text-cream">{author?.nick}</p>
                <p className="truncate text-[11px] text-muted">
                  {author?.role} · <span suppressHydrationWarning>{timeAgo(topic.createdAt)}</span>
                </p>
              </div>
              {channel && (
                <Link
                  href={`/channel/${channel.id}`}
                  onClick={closeSheet}
                  className="ml-auto shrink-0 rounded-lg border border-line bg-surface-2 px-2 py-1 font-mono text-[9.5px] uppercase tracking-wider text-muted transition hover:text-cream"
                >
                  #{channel.name}
                </Link>
              )}
            </div>
            <h3 className="font-display mt-3 text-[16px] font-extrabold leading-tight text-cream">
              {topic.title}
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{topic.body}</p>
            <div className="mt-3 flex items-center gap-3 border-t border-line/70 pt-2.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
              <span className="text-volt tnum">рейтинг {topicScore(topic)}</span>
              <span className="tnum">{comments.length} реплик</span>
              <span className="ml-auto text-iris">{topic.kind}</span>
            </div>
          </div>

          <div className="space-y-3">
            {roots.length === 0 && (
              <p className="rounded-2xl border border-dashed border-line px-4 py-6 text-center text-[12.5px] text-muted">
                Пока тишина. Стань первым — напиши реплику и получи +5 XP.
              </p>
            )}
            {roots.map((c) => (
              <div key={c.id} className="space-y-3">
                <CommentRow
                  comment={c}
                  onReply={() => setReplyTo(c)}
                  onDelete={() => deleteComment(c.id)}
                  canDelete={Boolean(me && me.id === c.authorId)}
                />
                {repliesOf(c.id).map((r) => (
                  <div key={r.id} className="ml-6 border-l border-line/80 pl-3">
                    <CommentRow
                      comment={r}
                      onReply={() => setReplyTo(r)}
                      onDelete={() => deleteComment(r.id)}
                      canDelete={Boolean(me && me.id === r.authorId)}
                      isReply
                      parentNick={userById.get(c.authorId)?.nick}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </Sheet>
  );
}

function CommentRow({
  comment,
  onReply,
  onDelete,
  canDelete,
  isReply,
  parentNick,
}: {
  comment: Comment;
  onReply: () => void;
  onDelete: () => void;
  canDelete: boolean;
  isReply?: boolean;
  parentNick?: string;
}) {
  const { userById } = useStore();
  const author = userById.get(comment.authorId);
  return (
    <div className="rounded-[18px] border border-line/70 bg-surface/45 p-3">
      <div className="flex items-center gap-2.5">
        <UserAvatar user={author} size={30} withLevel={false} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[12.5px] font-bold text-cream">{author?.nick ?? "участник"}</span>
            {author && (
              <span className="shrink-0 rounded border border-iris/35 bg-iris/12 px-1 font-mono text-[9px] font-bold uppercase tracking-wider text-[#b6adff]">
                Ур. {levelOf(author.xp)}
              </span>
            )}
          </div>
          <span suppressHydrationWarning className="text-[10.5px] text-muted">
            {timeAgo(comment.createdAt)}
          </span>
        </div>
        {canDelete && (
          <button
            onClick={onDelete}
            aria-label="Удалить комментарий"
            className="grid h-7 w-7 place-items-center rounded-full text-muted/60 transition hover:bg-flame/15 hover:text-flame"
          >
            <IconTrash width={14} height={14} />
          </button>
        )}
      </div>
      <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-cream/90">
        {isReply && parentNick && <span className="mr-1 font-bold text-iris">{parentNick}</span>}
        {comment.body}
      </p>
      <button
        onClick={onReply}
        className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[11px] font-bold text-muted transition hover:border-iris/50 hover:text-cream"
      >
        <IconReply width={13} height={13} /> Ответить
      </button>
    </div>
  );
}
