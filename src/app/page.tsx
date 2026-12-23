"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import type { TopicKind } from "@/lib/types";
import { cn, levelOf, levelTitle, topicScore, xpIntoLevel, xpToNext } from "@/lib/utils";
import { TopicCard } from "@/components/TopicCard";
import { ChannelRow } from "@/components/ChannelRow";
import { Fab } from "@/components/Fab";
import { Reveal, ScrambleText } from "@/components/Motion";
import { UserAvatar } from "@/components/Avatar";
import { IconBell, IconPlus, IconSearch, IconSpark, IconSwap } from "@/components/Icons";

const KIND_FILTERS: Array<{ key: "all" | TopicKind; label: string }> = [
  { key: "all", label: "Все" },
  { key: "Обсуждение", label: "Обсуждения" },
  { key: "Делюсь навыком", label: "Делюсь навыком" },
  { key: "Ищу напарника", label: "Ищу напарника" },
];

export default function HomePage() {
  const { state, me, openSheet, unreadCount, userById } = useStore();
  const [tab, setTab] = useState<"feed" | "chats">("feed");
  const [kind, setKind] = useState<"all" | TopicKind>("all");
  const [sort, setSort] = useState<"new" | "top">("new");

  const topics = useMemo(() => {
    const filtered = state.topics.filter((t) => (kind === "all" ? true : t.kind === kind));
    const sorted = filtered.slice().sort((a, b) => {
      if (sort === "top") return topicScore(b) - topicScore(a);
      const pin = Number(b.pinned ?? false) - Number(a.pinned ?? false);
      return pin !== 0 ? pin : b.createdAt - a.createdAt;
    });
    return sorted;
  }, [state.topics, kind, sort]);

  const ticker = useMemo(() => {
    const items = state.topics
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 6)
      .map((t) => {
        const channel = state.channels.find((c) => c.id === t.channelId);
        const author = state.users.find((u) => u.id === t.authorId);
        return `${author?.nick ?? "участник"} → #${channel?.name ?? "клуб"}: ${t.title}`;
      });
    return [...items, ...items];
  }, [state.topics, state.channels, state.users]);

  const level = me ? levelOf(me.xp) : 1;

  const skillTopics = useMemo(
    () =>
      state.topics
        .filter((t) => t.kind !== "Обсуждение")
        .sort((a, b) => topicScore(b) - topicScore(a))
        .slice(0, 8),
    [state.topics],
  );

  const leaders = useMemo(
    () => state.users.slice().sort((a, b) => b.xp - a.xp).slice(0, 5),
    [state.users],
  );

  return (
    <main className="relative">
      {/* ---------- sticky header ---------- */}
      <header className="glass sticky top-0 z-30 border-b border-line/70 px-4 pb-2.5 pt-4">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-[19px] font-extrabold leading-none tracking-[-0.03em] text-cream">
              <ScrambleText text="ТОТ" />
              <span className="text-volt">
                <ScrambleText text="КЛУБ" duration={1200} />
              </span>
            </h1>
            <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted">
              закрытая школьная платформа
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {me && (
              <div className="hidden shrink-0 items-center gap-2 rounded-full border border-line bg-surface/80 py-1 pl-2.5 pr-1 sm:flex">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-volt">
                  Ур. {level}
                </span>
                <span className="h-3.5 w-px bg-line" />
                <span className="font-mono text-[10.5px] text-muted tnum">{me.xp} XP</span>
              </div>
            )}
            <Link
              href="/profile?tab=notifications"
              aria-label="Уведомления"
              className="relative grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-muted transition hover:text-cream active:scale-95"
            >
              <IconBell width={17} height={17} />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-flame px-1 font-mono text-[9px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
            <Link href="/profile" aria-label="Профиль" className="shrink-0">
              <UserAvatar user={me ?? undefined} size={36} ring />
            </Link>
          </div>
        </div>

        {/* search capsule */}
        <Link
          href="/search"
          className="mt-3 flex items-center gap-2.5 rounded-full border border-line bg-surface/80 py-3 pl-4 pr-3 transition hover:border-iris/50 hover:bg-surface-2 active:scale-[0.99]"
        >
          <IconSearch width={17} height={17} className="text-muted" />
          <span className="flex-1 truncate text-[13.5px] text-muted">Поиск тем, каналов...</span>
          <span className="rounded-full border border-line bg-surface-2 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-muted">
            клуб
          </span>
        </Link>

        {/* tabs */}
        <div className="relative mt-3 grid grid-cols-2 rounded-full border border-line bg-surface/70 p-1">
          <span
            aria-hidden
            className="absolute inset-y-1 rounded-full bg-gradient-to-br from-surface-3 to-surface-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-transform duration-[380ms] [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]"
            style={{ width: "calc(50% - 4px)", left: 4, transform: `translateX(${tab === "chats" ? "100%" : "0%"})` }}
          />
          {(
            [
              { key: "feed", label: "Лента" },
              { key: "chats", label: "Чаты" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "relative z-10 rounded-full py-2 text-[13px] font-extrabold transition-colors",
                tab === t.key ? "text-cream" : "text-muted",
              )}
            >
              {t.label}
              {t.key === "chats" && (
                <span className="ml-1.5 font-mono text-[10px] text-muted tnum">{state.channels.length}</span>
              )}
            </button>
          ))}
        </div>
      </header>

      {/* ---------- content ---------- */}
      {tab === "feed" ? (
        <div className="px-4 pb-6 pt-4">
          {/* live ticker */}
          <div
            className={cn(
              "relative mb-4 overflow-hidden rounded-2xl border border-line bg-surface/50 py-2",
              ticker.length === 0 && "hidden",
            )}
          >
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-ink to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-ink to-transparent" />
            <div className="marquee flex w-max gap-6 whitespace-nowrap px-4">
              {ticker.map((line, i) => (
                <span key={i} className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                  <span className="mr-2 text-volt">●</span>
                  {line}
                </span>
              ))}
            </div>
          </div>

          {/* skill exchange rail */}
          {skillTopics.length > 0 && (
            <Reveal className="mb-4">
              <div className="mb-2 flex items-center gap-2">
                <IconSwap width={14} height={14} className="text-volt" />
                <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  обмен навыками
                </h2>
                <span className="ml-auto font-mono text-[10px] text-muted tnum">
                  {skillTopics.length}
                </span>
              </div>
              <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
                {skillTopics.map((t) => {
                  const author = userById.get(t.authorId);
                  const channel = state.channels.find((c) => c.id === t.channelId);
                  return (
                    <button
                      key={t.id}
                      onClick={() => openSheet({ name: "comments", topicId: t.id })}
                      className="w-[212px] shrink-0 rounded-[18px] border border-line bg-surface/55 p-3 text-left transition hover:border-volt/45 hover:bg-surface active:scale-[0.98]"
                    >
                      <span className="flex items-center gap-2">
                        <UserAvatar user={author} size={26} />
                        <span className="truncate text-[11px] font-semibold text-muted">
                          {author?.nick}
                        </span>
                        <span className="ml-auto shrink-0 font-mono text-[9px] uppercase tracking-wider text-muted">
                          #{channel?.name}
                        </span>
                      </span>
                      <span className="font-display mt-2 line-clamp-2 block text-[13px] font-bold leading-snug text-cream">
                        {t.title}
                      </span>
                      <span className="mt-2.5 flex items-center gap-1.5">
                        <span className="truncate rounded-md border border-volt/35 bg-volt/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-volt">
                          {t.skill ?? t.kind}
                        </span>
                        <span className="ml-auto shrink-0 font-mono text-[10.5px] text-cream tnum">
                          ▲ {topicScore(t)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </Reveal>
          )}

          {/* progress strip */}
          {me && (
            <Reveal className="mb-4">
              <div className="relative overflow-hidden rounded-[20px] border border-iris/25 bg-[linear-gradient(120deg,rgba(122,108,255,0.16),rgba(53,224,208,0.08))] p-3.5">
                <div className="flex items-center gap-3">
                  <UserAvatar user={me} size={40} withLevel />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-cream">
                      {me.name.split(" ")[0]}, {levelTitle(level)}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      до Ур. {level + 1}: {xpToNext(me.xp)} XP
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[15px] font-bold text-volt tnum">{me.xp}</span>
                </div>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-black/40">
                  <div
                    className="bar-grow h-full rounded-full bg-gradient-to-r from-volt to-aqua"
                    style={{ width: `${xpIntoLevel(me.xp)}%` }}
                  />
                </div>
              </div>
            </Reveal>
          )}

          {/* filters */}
          <div className="mb-3 flex items-center gap-2">
            <div className="no-scrollbar -mx-1 flex flex-1 gap-1.5 overflow-x-auto px-1 pb-0.5">
              {KIND_FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setKind(f.key)}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-[11.5px] font-bold transition active:scale-95",
                    kind === f.key
                      ? "border-volt/60 bg-volt/12 text-volt"
                      : "border-line bg-surface/60 text-muted hover:text-cream",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setSort((s) => (s === "new" ? "top" : "new"))}
              className="shrink-0 rounded-full border border-line bg-surface/60 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-muted transition hover:text-cream"
            >
              {sort === "new" ? "сначала новые" : "по рейтингу"}
            </button>
          </div>

          <div className="space-y-3">
            {topics.map((topic, i) => (
              <Reveal key={topic.id} delay={Math.min(i, 6) * 55}>
                <TopicCard topic={topic} />
              </Reveal>
            ))}
            {topics.length === 0 && (
              <div className="rounded-[22px] border border-dashed border-line px-5 py-10 text-center">
                <p className="font-display text-[15px] font-bold text-cream">Здесь пока пусто</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                  В этом фильтре нет тем. Начни обсуждение первым — клуб даст +15 XP.
                </p>
                <button
                  onClick={() => openSheet({ name: "topicForm" })}
                  className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-volt px-4 py-2.5 text-[12.5px] font-extrabold text-ink transition active:scale-95"
                >
                  <IconPlus width={16} height={16} strokeWidth={2.6} /> Создать тему
                </button>
              </div>
            )}
          </div>

          <footer className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-line/60 bg-surface/30 px-4 py-3 text-center">
            <IconSpark width={14} height={14} className="text-volt" />
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              данные хранятся локально · {state.users.length} участников
            </p>
          </footer>
        </div>
      ) : (
        <div className="px-4 pb-6 pt-4">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[16px] font-extrabold text-cream">Чаты и каналы</h2>
              <p className="mt-1 text-[12px] text-muted">
                {state.channels.length} пространств · {state.topics.length} тем в обсуждении
              </p>
            </div>
            <button
              onClick={() => openSheet({ name: "channelForm" })}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-volt/45 bg-volt/10 px-3 py-2 text-[11.5px] font-bold text-volt transition active:scale-95"
            >
              <IconPlus width={14} height={14} strokeWidth={2.6} /> Канал
            </button>
          </div>

          <div className="space-y-2.5">
            {state.channels.map((channel, i) => (
              <Reveal key={channel.id} delay={i * 50}>
                <ChannelRow channel={channel} variant="chat" />
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <button
              onClick={() => openSheet({ name: "channelForm" })}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-[20px] border border-dashed border-line px-4 py-5 text-[13px] font-bold text-muted transition hover:border-volt/50 hover:text-cream"
            >
              <IconPlus width={16} height={16} /> Создать свой канал (+20 XP)
            </button>
          </Reveal>

          <Reveal delay={160}>
            <div className="mt-5 rounded-[22px] border border-line bg-surface/50 p-4">
              <div className="flex items-center gap-2">
                <IconSpark width={14} height={14} className="text-amber" />
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  актив клуба
                </h3>
              </div>
              <div className="mt-3 space-y-2.5">
                {leaders.map((u, i) => (
                  <div key={u.id} className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "w-4 shrink-0 text-center font-mono text-[11px] font-bold tnum",
                        i === 0 ? "text-amber" : "text-muted",
                      )}
                    >
                      {i + 1}
                    </span>
                    <UserAvatar user={u} size={30} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-bold text-cream">{u.nick}</span>
                      <span className="block font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted">
                        Ур. {levelOf(u.xp)} · {u.role}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-volt tnum">{u.xp} XP</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      )}

      <Fab onClick={() => openSheet({ name: "topicForm" })} label="Тема" />
    </main>
  );
}
