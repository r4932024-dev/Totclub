"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { cn, commentsCount, timeAgo, topicScore } from "@/lib/utils";
import { ChannelRow } from "@/components/ChannelRow";
import { Fab } from "@/components/Fab";
import { Reveal } from "@/components/Motion";
import { IconPlus, IconSearch, IconSpark, IconUsers } from "@/components/Icons";

export default function ChannelsPage() {
  const { state, me, openSheet } = useStore();
  const [category, setCategory] = useState<string>("Все");

  const categories = useMemo(
    () => ["Все", ...Array.from(new Set(state.channels.map((c) => c.category)))],
    [state.channels],
  );

  const channels = useMemo(() => {
    const list = state.channels.filter((c) => (category === "Все" ? true : c.category === category));
    return list.slice().sort((a, b) => {
      const mine = me ? Number(b.memberIds.includes(me.id)) - Number(a.memberIds.includes(me.id)) : 0;
      if (mine !== 0) return mine;
      const lastA = state.topics.filter((t) => t.channelId === a.id).sort((x, y) => y.createdAt - x.createdAt)[0];
      const lastB = state.topics.filter((t) => t.channelId === b.id).sort((x, y) => y.createdAt - x.createdAt)[0];
      return (lastB?.createdAt ?? b.createdAt) - (lastA?.createdAt ?? a.createdAt);
    });
  }, [state.channels, state.topics, category, me]);

  const myChannels = channels.filter((c) => me && c.memberIds.includes(me.id));
  const otherChannels = channels.filter((c) => !me || !c.memberIds.includes(me.id));

  const totalMembers = new Set(state.channels.flatMap((c) => c.memberIds)).size;

  return (
    <main className="relative">
      <header className="glass sticky top-0 z-30 border-b border-line/70 px-4 pb-3 pt-4">
        <div className="flex items-end gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[22px] font-extrabold leading-none text-cream">Каналы</h1>
            <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
              {state.channels.length} пространств · {totalMembers} участников
            </p>
          </div>
          <Link
            href="/search"
            aria-label="Поиск"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-muted transition hover:text-cream active:scale-95"
          >
            <IconSearch width={17} height={17} />
          </Link>
        </div>

        <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition active:scale-95",
                category === c
                  ? "border-volt/60 bg-volt/12 text-volt"
                  : "border-line bg-surface/60 text-muted hover:text-cream",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      <div className="px-4 pb-8 pt-4">
        <Reveal>
          <div className="relative mb-4 overflow-hidden rounded-[22px] border border-volt/25 bg-[linear-gradient(120deg,rgba(214,255,75,0.14),rgba(255,106,61,0.08))] p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-volt/40 bg-volt/15 text-volt">
                <IconSpark width={20} height={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[14px] font-extrabold text-cream">Свой канал — свой клуб</p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-muted">
                  Собери участников вокруг темы: от олимпиадной физики до настолок на перемене.
                </p>
              </div>
            </div>
            <button
              onClick={() => openSheet({ name: "channelForm" })}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-volt px-4 py-3 text-[13px] font-extrabold text-ink transition active:scale-[0.98]"
            >
              <IconPlus width={16} height={16} strokeWidth={2.6} /> Создать канал (+20 XP)
            </button>
          </div>
        </Reveal>

        {myChannels.length > 0 && (
          <section className="mb-5">
            <h2 className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              <IconUsers width={13} height={13} /> мои каналы
            </h2>
            <div className="space-y-2.5">
              {myChannels.map((c, i) => (
                <Reveal key={c.id} delay={i * 45}>
                  <ChannelRow channel={c} />
                </Reveal>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            {myChannels.length ? "остальные каналы" : "все каналы"}
          </h2>
          <div className="space-y-2.5">
            {otherChannels.map((c, i) => (
              <Reveal key={c.id} delay={i * 45}>
                <ChannelRow channel={c} />
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            что обсуждают прямо сейчас
          </h2>
          <div className="space-y-2">
            {state.topics
              .slice()
              .sort((a, b) => topicScore(b) - topicScore(a))
              .slice(0, 4)
              .map((t) => {
                const channel = state.channels.find((c) => c.id === t.channelId);
                return (
                  <button
                    key={t.id}
                    onClick={() => openSheet({ name: "comments", topicId: t.id })}
                    className="flex w-full items-center gap-3 rounded-[18px] border border-line/70 bg-surface/40 p-3 text-left transition hover:border-iris/40"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-bold text-cream">{t.title}</span>
                      <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-wider text-muted">
                        #{channel?.name} · <span suppressHydrationWarning>{timeAgo(t.createdAt)}</span>
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-volt tnum">▲ {topicScore(t)}</span>
                    <span className="shrink-0 font-mono text-[11px] text-muted tnum">
                      {commentsCount(state, t.id)}
                    </span>
                  </button>
                );
              })}
          </div>
        </section>
      </div>

      <Fab onClick={() => openSheet({ name: "channelForm" })} label="Канал" />
    </main>
  );
}
