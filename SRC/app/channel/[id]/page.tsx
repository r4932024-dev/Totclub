"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { cn, commentsCount, topicScore } from "@/lib/utils";
import { ChannelAvatar, UserAvatar } from "@/components/Avatar";
import { TopicCard } from "@/components/TopicCard";
import { Fab } from "@/components/Fab";
import { Reveal } from "@/components/Motion";
import {
  IconBack,
  IconDots,
  IconEdit,
  IconPlus,
  IconSpark,
  IconTrash,
  IconUsers,
} from "@/components/Icons";

export default function ChannelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { state, me, channelById, userById, toggleJoin, openSheet, deleteChannel } = useStore();
  const channel = channelById.get(id);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 26);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const topics = useMemo(
    () =>
      state.topics
        .filter((t) => t.channelId === id)
        .sort((a, b) => {
          const pin = Number(b.pinned ?? false) - Number(a.pinned ?? false);
          return pin !== 0 ? pin : b.createdAt - a.createdAt;
        }),
    [state.topics, id],
  );

  const replies = useMemo(
    () => topics.reduce((acc, t) => acc + commentsCount(state, t.id), 0),
    [topics, state],
  );

  if (!channel) {
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <p className="font-display text-[18px] font-extrabold text-cream">Канал не найден</p>
          <p className="mt-2 text-[13px] text-muted">Возможно, его удалил владелец.</p>
          <Link
            href="/channels"
            className="mx-auto mt-5 block rounded-full bg-volt px-5 py-3 text-[13px] font-extrabold text-ink"
          >
            Ко всем каналам
          </Link>
        </div>
      </main>
    );
  }

  const joined = Boolean(me && channel.memberIds.includes(me.id));
  const owner = userById.get(channel.ownerId);
  const isOwner = Boolean(me && me.id === channel.ownerId);
  const topTopic = topics.slice().sort((a, b) => topicScore(b) - topicScore(a))[0];

  return (
    <main className="relative">
      <header className="glass sticky top-0 z-30 border-b border-line/70 px-4 pb-3 pt-3">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
            aria-label="Назад"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-cream transition hover:bg-surface-2 active:scale-95"
          >
            <IconBack width={17} height={17} />
          </button>

          <ChannelAvatar
            icon={channel.icon}
            color={channel.color}
            size={scrolled ? 34 : 42}
            className="transition-all duration-300"
          />

          <div className="min-w-0 flex-1">
            <h1
              className={cn(
                "font-display truncate font-extrabold leading-tight text-cream transition-all duration-300",
                scrolled ? "text-[15px]" : "text-[17px]",
              )}
            >
              {channel.name}
            </h1>
            <p className="truncate font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted">
              {channel.category} · {channel.memberIds.length} участников
            </p>
          </div>

          <button
            onClick={() => me && toggleJoin(channel.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-[11.5px] font-bold transition active:scale-95",
              joined
                ? "border-line bg-surface-2 text-muted"
                : "border-volt/50 bg-volt/10 text-volt",
            )}
          >
            {joined ? "Выйти" : "Вступить"}
          </button>

          {isOwner && (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Настройки канала"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-muted transition hover:text-cream active:scale-95"
              >
                <IconDots width={16} height={16} />
              </button>
              {menuOpen && (
                <>
                  <button className="fixed inset-0 z-10 cursor-default" aria-label="Закрыть меню" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-10 z-20 w-44 overflow-hidden rounded-2xl border border-line bg-ink-2 p-1 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9)]">
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        openSheet({ name: "channelForm", channelId: channel.id });
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-cream transition hover:bg-surface-2"
                    >
                      <IconEdit width={16} height={16} /> Настройки
                    </button>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        openSheet({
                          name: "confirm",
                          title: "Удалить канал?",
                          text: `Канал «${channel.name}» и ${topics.length} тем будут удалены.`,
                          confirmLabel: "Удалить канал",
                          onConfirm: () => {
                            deleteChannel(channel.id);
                            router.push("/channels");
                          },
                        });
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-flame transition hover:bg-flame/10"
                    >
                      <IconTrash width={16} height={16} /> Удалить
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div
          className={cn(
            "grid overflow-hidden transition-all duration-300",
            scrolled ? "grid-rows-[0fr] opacity-0" : "mt-3 grid-rows-[1fr] opacity-100",
          )}
        >
          <div className="min-h-0">
            <p className="text-[12.5px] leading-relaxed text-muted">{channel.description}</p>
            <div className="mt-3 flex items-center gap-2">
              <div className="flex -space-x-2">
                {channel.memberIds.slice(0, 5).map((mid) => (
                  <UserAvatar key={mid} user={userById.get(mid)} size={26} ring />
                ))}
                {channel.memberIds.length > 5 && (
                  <span className="grid h-[26px] w-[26px] place-items-center rounded-full border border-ink bg-surface-3 font-mono text-[9px] text-muted">
                    +{channel.memberIds.length - 5}
                  </span>
                )}
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                в канале
              </span>
              <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                ведёт {owner?.nick ?? "клуб"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="px-4 pb-8 pt-4">
        <div className="mb-4 grid grid-cols-3 gap-2">
          {[
            { label: "тем", value: topics.length, tone: "text-cream" },
            { label: "реплик", value: replies, tone: "text-aqua" },
            { label: "участников", value: channel.memberIds.length, tone: "text-volt" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-line/80 bg-surface/50 px-3 py-2.5 text-center"
            >
              <p className={cn("font-mono text-[17px] font-bold tnum", s.tone)}>{s.value}</p>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        {topTopic && (
          <Reveal className="mb-4">
            <div className="flex items-center gap-2.5 rounded-2xl border border-amber/25 bg-amber/8 p-3">
              <IconSpark width={16} height={16} className="shrink-0 text-amber" />
              <p className="min-w-0 flex-1 truncate text-[12px] text-cream/90">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-amber">
                  горячее в канале ·{" "}
                </span>
                {topTopic.title}
              </p>
              <span className="shrink-0 font-mono text-[11px] text-amber tnum">
                ▲ {topicScore(topTopic)}
              </span>
            </div>
          </Reveal>
        )}

        <div className="space-y-3">
          {topics.map((topic, i) => (
            <Reveal key={topic.id} delay={Math.min(i, 6) * 55}>
              <TopicCard topic={topic} showChannel={false} />
            </Reveal>
          ))}

          {topics.length === 0 && (
            <div className="rounded-[22px] border border-dashed border-line px-5 py-12 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-line bg-surface text-muted">
                <IconUsers width={20} height={20} />
              </span>
              <p className="font-display mt-3 text-[15px] font-bold text-cream">В канале пока нет тем</p>
              <p className="mx-auto mt-1.5 max-w-[260px] text-[12.5px] leading-relaxed text-muted">
                Задай первую тему — она сразу появится в ленте клуба и принесёт +15 XP.
              </p>
              <button
                onClick={() => openSheet({ name: "topicForm", channelId: channel.id })}
                className="mx-auto mt-4 flex items-center gap-2 rounded-full bg-volt px-4 py-2.5 text-[12.5px] font-extrabold text-ink transition active:scale-95"
              >
                <IconPlus width={16} height={16} strokeWidth={2.6} /> Создать тему
              </button>
            </div>
          )}
        </div>
      </div>

      <Fab onClick={() => openSheet({ name: "topicForm", channelId: channel.id })} label="Тема" />
    </main>
  );
}


