"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { cn, commentsCount, timeAgo, topicScore } from "@/lib/utils";
import { ChannelAvatar, UserAvatar } from "@/components/Avatar";
import { Reveal } from "@/components/Motion";
import { IconBack, IconClose, IconSearch, IconSpark } from "@/components/Icons";

type Filter = "all" | "channels" | "chats" | "posts";

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: "all", label: "Все" },
  { key: "channels", label: "Каналы" },
  { key: "chats", label: "Чаты" },
  { key: "posts", label: "Посты" },
];

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRegExp(q)})`, "ig"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="rounded bg-volt/25 px-0.5 text-volt">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export default function SearchPage() {
  const router = useRouter();
  const { state, openSheet, pushSearch, userById } = useStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => inputRef.current?.focus(), 220);
    return () => window.clearTimeout(t);
  }, []);

  const q = query.trim().toLowerCase();

  const channelResults = useMemo(() => {
    if (!q) return [];
    return state.channels.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q),
    );
  }, [state.channels, q]);

  const topicResults = useMemo(() => {
    if (!q) return [];
    return state.topics.filter((t) => {
      const author = userById.get(t.authorId);
      const channel = state.channels.find((c) => c.id === t.channelId);
      return (
        t.title.toLowerCase().includes(q) ||
        t.body.toLowerCase().includes(q) ||
        (t.skill ?? "").toLowerCase().includes(q) ||
        t.kind.toLowerCase().includes(q) ||
        (author?.nick ?? "").toLowerCase().includes(q) ||
        (author?.name ?? "").toLowerCase().includes(q) ||
        (channel?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [state.topics, state.channels, userById, q]);

  const commentResults = useMemo(() => {
    if (!q) return [];
    return state.comments.filter(
      (c) =>
        c.body.toLowerCase().includes(q) ||
        (userById.get(c.authorId)?.nick ?? "").toLowerCase().includes(q),
    );
  }, [state.comments, userById, q]);

  const total = channelResults.length + topicResults.length + commentResults.length;
  const showChannels = filter === "all" || filter === "channels";
  const showChats = filter === "all" || filter === "chats";
  const showPosts = filter === "all" || filter === "posts";

  const recentTopics = useMemo(
    () => state.topics.slice().sort((a, b) => b.createdAt - a.createdAt).slice(0, 5),
    [state.topics],
  );

  function commitSearch(term: string) {
    const value = term.trim();
    if (value.length > 1) pushSearch(value);
  }

  return (
    <main className="relative min-h-dvh">
      <header className="glass sticky top-0 z-30 border-b border-line/70 px-3 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.back()}
            aria-label="Назад"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-cream transition hover:bg-surface-2 active:scale-95"
          >
            <IconBack width={18} height={18} />
          </button>
          <div className="relative flex-1">
            <IconSearch
              width={17}
              height={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onBlur={() => commitSearch(query)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitSearch(query);
                if (e.key === "Escape") router.back();
              }}
              placeholder="Поиск тем, каналов..."
              className="w-full rounded-full border border-line bg-surface/80 py-3 pl-11 pr-10 text-[14px] text-cream outline-none transition placeholder:text-muted/70 focus:border-iris/70 focus:ring-4 focus:ring-iris/15"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Очистить поиск"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-surface-3 text-muted transition hover:text-cream active:scale-90"
              >
                <IconClose width={14} height={14} />
              </button>
            )}
          </div>
        </div>

        <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
          {FILTERS.map((f) => {
            const count =
              f.key === "channels"
                ? channelResults.length
                : f.key === "chats"
                  ? channelResults.length
                  : f.key === "posts"
                    ? topicResults.length + commentResults.length
                    : total;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition active:scale-95",
                  filter === f.key
                    ? "border-volt/60 bg-volt/12 text-volt"
                    : "border-line bg-surface/60 text-muted hover:text-cream",
                )}
              >
                {f.label}
                {q && <span className="ml-1.5 font-mono text-[10px] tnum">{count}</span>}
              </button>
            );
          })}
        </div>
      </header>

      <div className="px-4 pb-10 pt-4">
        {!q ? (
          <div className="space-y-6">
            {state.recentSearches.length > 0 && (
              <section>
                <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  недавние запросы
                </h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {state.recentSearches.map((term) => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="rounded-full border border-line bg-surface/70 px-3 py-1.5 text-[12px] font-semibold text-cream transition hover:border-iris/50 active:scale-95"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section>
              <div className="flex items-center gap-2">
                <IconSpark width={14} height={14} className="text-volt" />
                <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  популярные каналы
                </h2>
              </div>
              <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto pb-1">
                {state.channels.slice(0, 6).map((c) => (
                  <Link
                    key={c.id}
                    href={`/channel/${c.id}`}
                    className="flex shrink-0 items-center gap-2 rounded-2xl border border-line bg-surface/60 px-3 py-2 transition hover:border-iris/45"
                  >
                    <ChannelAvatar icon={c.icon} color={c.color} size={30} />
                    <span className="text-[12.5px] font-bold text-cream">{c.name}</span>
                  </Link>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                недавние обсуждения
              </h2>
              <div className="mt-2.5 space-y-2">
                {recentTopics.map((t, i) => {
                  const author = userById.get(t.authorId);
                  const channel = state.channels.find((c) => c.id === t.channelId);
                  return (
                    <Reveal key={t.id} delay={i * 45}>
                      <button
                        onClick={() => openSheet({ name: "comments", topicId: t.id })}
                        className="flex w-full items-center gap-3 rounded-[18px] border border-line/80 bg-surface/50 p-3 text-left transition hover:border-iris/40 hover:bg-surface"
                      >
                        <UserAvatar user={author} size={34} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-bold text-cream">{t.title}</span>
                          <span className="mt-0.5 block truncate text-[11px] text-muted">
                            #{channel?.name} · {author?.nick} ·{" "}
                            <span suppressHydrationWarning>{timeAgo(t.createdAt)}</span>
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-volt tnum">
                          {commentsCount(state, t.id)}
                        </span>
                      </button>
                    </Reveal>
                  );
                })}
              </div>
            </section>
          </div>
        ) : total === 0 ? (
          <div className="rounded-[22px] border border-dashed border-line px-5 py-12 text-center">
            <p className="font-display text-[15px] font-bold text-cream">Ничего не нашли</p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
              По запросу «{query}» в клубе пусто. Попробуй короче или создай тему сам.
            </p>
            <button
              onClick={() => openSheet({ name: "topicForm" })}
              className="mx-auto mt-4 rounded-full bg-volt px-4 py-2.5 text-[12.5px] font-extrabold text-ink transition active:scale-95"
            >
              Создать тему
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              найдено: {total}
            </p>

            {showChannels && channelResults.length > 0 && (
              <section>
                <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">каналы</h2>
                <div className="mt-2 space-y-2">
                  {channelResults.map((c, i) => (
                    <Reveal key={c.id} delay={i * 40}>
                      <Link
                        href={`/channel/${c.id}`}
                        className="flex items-center gap-3 rounded-[18px] border border-line/80 bg-surface/60 p-3 transition hover:border-iris/40"
                      >
                        <ChannelAvatar icon={c.icon} color={c.color} size={42} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-extrabold text-cream">
                            <Highlight text={c.name} query={query} />
                          </span>
                          <span className="mt-0.5 block truncate text-[11.5px] text-muted">
                            <Highlight text={`${c.category} · ${c.description}`} query={query} />
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-muted tnum">
                          {c.memberIds.length} уч.
                        </span>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              </section>
            )}

            {showChats && channelResults.length > 0 && (
              <section>
                <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  чаты (последняя активность)
                </h2>
                <div className="mt-2 space-y-2">
                  {channelResults.map((c) => {
                    const last = state.topics
                      .filter((t) => t.channelId === c.id)
                      .sort((a, b) => b.createdAt - a.createdAt)[0];
                    return (
                      <button
                        key={`chat-${c.id}`}
                        onClick={() => (last ? openSheet({ name: "comments", topicId: last.id }) : router.push(`/channel/${c.id}`))}
                        className="flex w-full items-center gap-3 rounded-[18px] border border-line/80 bg-surface/40 p-3 text-left transition hover:border-aqua/40"
                      >
                        <ChannelAvatar icon={c.icon} color={c.color} size={38} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12.5px] font-bold text-cream">
                            #{c.name}
                          </span>
                          <span className="block truncate text-[11.5px] text-muted">
                            {last ? last.title : "пока нет тем"}
                          </span>
                        </span>
                        {last && (
                          <span suppressHydrationWarning className="shrink-0 font-mono text-[10px] text-muted">
                            {timeAgo(last.createdAt)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {showPosts && topicResults.length > 0 && (
              <section>
                <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">посты</h2>
                <div className="mt-2 space-y-2">
                  {topicResults.map((t, i) => {
                    const author = userById.get(t.authorId);
                    const channel = state.channels.find((c) => c.id === t.channelId);
                    return (
                      <Reveal key={t.id} delay={i * 40}>
                        <button
                          onClick={() => openSheet({ name: "comments", topicId: t.id })}
                          className="w-full rounded-[18px] border border-line/80 bg-surface/60 p-3 text-left transition hover:border-iris/40"
                        >
                          <div className="flex items-center gap-2">
                            <UserAvatar user={author} size={26} />
                            <span className="truncate text-[11.5px] font-semibold text-muted">
                              {author?.nick} · #{channel?.name}
                            </span>
                            <span className="ml-auto shrink-0 font-mono text-[10.5px] text-volt tnum">
                              ▲ {topicScore(t)}
                            </span>
                          </div>
                          <p className="mt-2 text-[13.5px] font-bold leading-snug text-cream">
                            <Highlight text={t.title} query={query} />
                          </p>
                          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted">
                            <Highlight text={t.body} query={query} />
                          </p>
                        </button>
                      </Reveal>
                    );
                  })}
                </div>
              </section>
            )}

            {showPosts && commentResults.length > 0 && (
              <section>
                <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">реплики</h2>
                <div className="mt-2 space-y-2">
                  {commentResults.slice(0, 12).map((c) => {
                    const topic = state.topics.find((t) => t.id === c.topicId);
                    const author = userById.get(c.authorId);
                    return (
                      <button
                        key={c.id}
                        onClick={() => topic && openSheet({ name: "comments", topicId: topic.id })}
                        className="flex w-full items-start gap-2.5 rounded-[18px] border border-line/70 bg-surface/40 p-3 text-left transition hover:border-aqua/40"
                      >
                        <UserAvatar user={author} size={28} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11.5px] font-semibold text-muted">
                            {author?.nick} · в теме «{topic?.title}»
                          </span>
                          <span className="mt-1 block line-clamp-2 text-[12.5px] leading-relaxed text-cream/90">
                            <Highlight text={c.body} query={query} />
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
