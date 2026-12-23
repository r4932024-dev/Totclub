"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import type { Topic } from "@/lib/types";
import { cn, commentsCount, levelOf, levelTitle, myVote, timeAgo, topicScore } from "@/lib/utils";
import { UserAvatar } from "./Avatar";
import { IconArrowDown, IconArrowUp, IconChevronDown, IconDots, IconEdit, IconTrash } from "./Icons";

const KIND_STYLE: Record<string, string> = {
  Обсуждение: "border-line bg-surface-2 text-muted",
  "Делюсь навыком": "border-volt/35 bg-volt/10 text-volt",
  "Ищу напарника": "border-aqua/35 bg-aqua/10 text-aqua",
};

export function TopicCard({
  topic,
  compact = false,
  showChannel = true,
}: {
  topic: Topic;
  compact?: boolean;
  showChannel?: boolean;
}) {
  const { state, me, userById, channelById, vote, openSheet, deleteTopic } = useStore();
  const author = userById.get(topic.authorId);
  const channel = channelById.get(topic.channelId);
  const score = topicScore(topic);
  const current = myVote(topic, me?.id ?? null);
  const count = commentsCount(state, topic.id);
  const [burst, setBurst] = useState<{ value: number; key: number } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  const canManage = Boolean(me && (me.id === topic.authorId || channel?.ownerId === me.id));

  function handleVote(value: 1 | -1) {
    if (!me) {
      openSheet({ name: "signin" });
      return;
    }
    const next = current === value ? 0 : value;
    setBurst({ value: next, key: Date.now() });
    vote(topic.id, value);
    window.setTimeout(() => setBurst(null), 850);
  }

  return (
    <article className="relative overflow-hidden rounded-[22px] border border-line/80 bg-surface/70 p-4 transition-[border-color,transform] duration-300 hover:border-iris/35">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-50"
      />

      <header className="flex items-center gap-3">
        <UserAvatar user={author} size={38} withLevel />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[13.5px] font-bold text-cream">{author?.nick ?? "участник"}</span>
            {author && (
              <span
                className="shrink-0 rounded-md border border-iris/40 bg-iris/15 px-1.5 py-px font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#b6adff]"
                title={levelTitle(levelOf(author.xp))}
              >
                Ур. {levelOf(author.xp)}
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted">
            {showChannel && channel && (
              <>
                <Link
                  href={`/channel/${channel.id}`}
                  className="truncate font-semibold transition-colors hover:text-cream"
                >
                  <span aria-hidden className="mr-0.5 opacity-60">
                    #
                  </span>
                  {channel.name}
                </Link>
                <span aria-hidden className="opacity-40">
                  ·
                </span>
              </>
            )}
            <span suppressHydrationWarning className="truncate">
              {timeAgo(topic.createdAt)}
            </span>
            {topic.editedAt && <span className="opacity-60">изм.</span>}
          </div>
        </div>

        {canManage && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Действия с темой"
              className="grid h-8 w-8 place-items-center rounded-full border border-line bg-surface-2 text-muted transition hover:text-cream active:scale-95"
            >
              <IconDots width={16} height={16} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-9 z-20 w-44 overflow-hidden rounded-2xl border border-line bg-ink-2 p-1 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9)]">
                {me?.id === topic.authorId && (
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      openSheet({ name: "topicForm", topicId: topic.id, channelId: topic.channelId });
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-cream transition hover:bg-surface-2"
                  >
                    <IconEdit width={16} height={16} /> Редактировать
                  </button>
                )}
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    openSheet({
                      name: "confirm",
                      title: "Удалить тему?",
                      text: `«${topic.title}» и все комментарии к ней будут удалены безвозвратно.`,
                      confirmLabel: "Удалить тему",
                      onConfirm: () => deleteTopic(topic.id),
                    });
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-flame transition hover:bg-flame/10"
                >
                  <IconTrash width={16} height={16} /> Удалить
                </button>
                {channel && (
                  <Link
                    href={`/channel/${channel.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-muted transition hover:bg-surface-2 hover:text-cream"
                  >
                    <IconChevronDown width={16} height={16} className="-rotate-90" /> В канал
                  </Link>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      <div className="mt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "rounded-lg border px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.1em]",
              KIND_STYLE[topic.kind] ?? KIND_STYLE.Обсуждение,
            )}
          >
            {topic.kind}
          </span>
          {topic.skill && (
            <span className="rounded-lg border border-line bg-surface-2 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted">
              {topic.skill}
            </span>
          )}
          {topic.pinned && (
            <span className="rounded-lg border border-amber/40 bg-amber/10 px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.1em] text-amber">
              закреп
            </span>
          )}
        </div>

        <h3 className="font-display mt-2.5 text-[16.5px] font-extrabold leading-[1.28] text-cream">
          {topic.title}
        </h3>
        <p
          className={cn(
            "mt-1.5 text-[13.5px] leading-relaxed text-muted",
            compact ? "line-clamp-2" : "line-clamp-4",
          )}
        >
          {topic.body}
        </p>
      </div>

      <footer className="mt-3.5 flex items-center gap-2 border-t border-line/70 pt-3">
        <div className="relative flex items-center gap-1 rounded-full border border-line bg-surface-2 p-1">
          {burst && (
            <span
              key={burst.key}
              className={cn(
                "float-score pointer-events-none absolute -top-1 left-1/2 font-mono text-[12px] font-bold",
                burst.value >= 0 ? "text-volt" : "text-flame",
              )}
            >
              {burst.value >= 0 ? "+1" : "−1"}
            </span>
          )}
          <button
            onClick={() => handleVote(1)}
            aria-label="Поддержать тему"
            aria-pressed={current === 1}
            className={cn(
              "grid h-8 w-8 place-items-center rounded-full transition active:scale-90",
              current === 1 ? "bg-volt text-ink" : "text-muted hover:bg-surface-3 hover:text-cream",
            )}
          >
            <IconArrowUp
              width={16}
              height={16}
              strokeWidth={current === 1 ? 2.4 : 1.8}
              className={cn(current === 1 && "animate-pop")}
            />
          </button>
          <span
            className={cn(
              "min-w-[26px] text-center font-mono text-[13px] font-bold tnum transition-colors",
              current === 1 ? "text-volt" : current === -1 ? "text-flame" : "text-cream",
            )}
          >
            {score}
          </span>
          <button
            onClick={() => handleVote(-1)}
            aria-label="Не поддерживать тему"
            aria-pressed={current === -1}
            className={cn(
              "grid h-8 w-8 place-items-center rounded-full transition active:scale-90",
              current === -1 ? "bg-flame text-white" : "text-muted hover:bg-surface-3 hover:text-cream",
            )}
          >
            <IconArrowDown
              width={16}
              height={16}
              strokeWidth={current === -1 ? 2.4 : 1.8}
              className={cn(current === -1 && "animate-pop")}
            />
          </button>
        </div>

        <button
          onClick={() => openSheet({ name: "comments", topicId: topic.id })}
          className="ml-auto flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3.5 py-2 text-[12.5px] font-bold text-cream transition hover:border-iris/60 hover:bg-iris/15 active:scale-[0.97]"
        >
          Обсудим?
          <span className="font-mono text-[11px] text-muted tnum">{count}</span>
          <IconChevronDown width={15} height={15} className="text-iris" />
        </button>
      </footer>
    </article>
  );
}
