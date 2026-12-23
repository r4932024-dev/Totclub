"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import type { Notif } from "@/lib/types";
import {
  cn,
  computeAwards,
  levelOf,
  levelTitle,
  timeAgo,
  xpIntoLevel,
  xpToNext,
} from "@/lib/utils";
import { UserAvatar } from "@/components/Avatar";
import { TopicCard } from "@/components/TopicCard";
import { Reveal } from "@/components/Motion";
import {
  IconBack,
  IconBell,
  IconCheck,
  IconEdit,
  IconFeed,
  IconFlame,
  IconLock,
  IconLogout,
  IconShield,
  IconSpark,
  IconStar,
  IconSwap,
  IconUsers,
} from "@/components/Icons";

const KIND_ICON: Record<string, ReactNode> = {
  like: <IconSpark width={15} height={15} />,
  dislike: <IconSpark width={15} height={15} />,
  comment: <IconFeed width={15} height={15} />,
  reply: <IconSwap width={15} height={15} />,
  topic: <IconFeed width={15} height={15} />,
  level: <IconStar width={15} height={15} />,
  award: <IconStar width={15} height={15} />,
  channel: <IconUsers width={15} height={15} />,
  system: <IconShield width={15} height={15} />,
};

export default function ProfilePage() {
  const router = useRouter();
  const { state, me, openSheet, signOut, readNotif, readAllNotifs, resetDemo, channelById } = useStore();
  const [tab, setTab] = useState<"topics" | "notifications">("topics");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") === "notifications") setTab("notifications");
  }, []);

  const myTopics = useMemo(
    () => (me ? state.topics.filter((t) => t.authorId === me.id).sort((a, b) => b.createdAt - a.createdAt) : []),
    [state.topics, me],
  );
  const myComments = useMemo(() => (me ? state.comments.filter((c) => c.authorId === me.id) : []), [state.comments, me]);
  const myChannels = useMemo(() => (me ? state.channels.filter((c) => c.memberIds.includes(me.id)) : []), [state.channels, me]);
  const notifs = useMemo(
    () => (me ? state.notifs.filter((n) => n.userId === me.id).sort((a, b) => b.createdAt - a.createdAt) : []),
    [state.notifs, me],
  );

  if (!me) {
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <p className="font-display text-[18px] font-extrabold text-cream">Ты не в клубе</p>
          <p className="mt-2 text-[13px] text-muted">Войди, чтобы видеть свой уровень, темы и награды.</p>
          <button
            onClick={() => openSheet({ name: "signin" })}
            className="mx-auto mt-5 block rounded-full bg-volt px-5 py-3 text-[13px] font-extrabold text-ink"
          >
            Войти в ТОТКЛУБ
          </button>
        </div>
      </main>
    );
  }

  const level = levelOf(me.xp);
  const awards = computeAwards(me, state);
  const unlocked = awards.filter((a) => a.value >= a.target);
  const unread = notifs.filter((n) => !n.read).length;

  function handleNotif(n: Notif) {
    readNotif(n.id);
    if (n.topicId) openSheet({ name: "comments", topicId: n.topicId });
    else if (n.channelId) router.push(`/channel/${n.channelId}`);
  }

  return (
    <main className="relative">
      <header className="glass sticky top-0 z-30 flex items-center gap-2.5 border-b border-line/70 px-4 py-3">
        <Link
          href="/"
          aria-label="В ленту"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-cream transition hover:bg-surface-2 active:scale-95"
        >
          <IconBack width={17} height={17} />
        </Link>
        <h1 className="font-display text-[16px] font-extrabold text-cream">Профиль</h1>
        <button
          onClick={() => openSheet({ name: "profileForm" })}
          className="ml-auto flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-2 text-[11.5px] font-bold text-muted transition hover:text-cream active:scale-95"
        >
          <IconEdit width={14} height={14} /> Изменить
        </button>
      </header>

      <div className="px-4 pb-10 pt-4">
        {/* hero */}
        <Reveal>
          <div className="relative overflow-hidden rounded-[26px] border border-line bg-surface/60 p-5">
            <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" />
            <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-iris/25 blur-3xl" />
            <div className="relative flex items-start gap-4">
              <div className="relative shrink-0">
                <UserAvatar user={me} size={72} ring />
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-volt/50 bg-ink px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-volt">
                  Ур. {level}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display truncate text-[18px] font-extrabold leading-tight text-cream">
                  {me.name}
                </h2>
                <p className="mt-0.5 truncate text-[12.5px] font-semibold text-muted">{me.nick}</p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
                  {me.role} · {me.grade}
                </p>
              </div>
            </div>

            <p className="relative mt-4 text-[12.5px] leading-relaxed text-muted">{me.bio}</p>

            {/* XP bar */}
            <div className="relative mt-4">
              <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <span>опыт клуба</span>
                <span className="text-volt tnum">
                  {me.xp} XP · {levelTitle(level)}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border border-line bg-black/45">
                <div
                  className="bar-grow h-full rounded-full bg-gradient-to-r from-volt via-[#9ee86b] to-aqua"
                  style={{ width: `${xpIntoLevel(me.xp)}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted tnum">
                <span>Ур. {level}</span>
                <span>ещё {xpToNext(me.xp)} XP до Ур. {level + 1}</span>
              </div>
            </div>

            {/* stats */}
            <div className="relative mt-4 grid grid-cols-4 gap-2">
              {[
                { icon: <IconShield width={14} height={14} />, label: "репутация", value: me.reputation, tone: "text-aqua" },
                { icon: <IconFeed width={14} height={14} />, label: "тем", value: myTopics.length, tone: "text-cream" },
                { icon: <IconSwap width={14} height={14} />, label: "реплик", value: myComments.length, tone: "text-iris" },
                { icon: <IconFlame width={14} height={14} />, label: "дней подряд", value: me.streak, tone: "text-flame" },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-line/80 bg-ink-2/70 px-2 py-2.5 text-center">
                  <span className={cn("mx-auto flex justify-center", s.tone)}>{s.icon}</span>
                  <p className={cn("mt-1 font-mono text-[15px] font-bold tnum", s.tone)}>{s.value}</p>
                  <p className="mt-0.5 font-mono text-[8.5px] uppercase leading-tight tracking-[0.1em] text-muted">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* awards */}
        <section className="mt-5">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              награды за активность
            </h2>
            <span className="font-mono text-[10px] text-volt tnum">
              {unlocked.length}/{awards.length}
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {awards.map((a, i) => {
              const done = a.value >= a.target;
              return (
                <Reveal key={a.id} delay={i * 40}>
                  <div
                    className={cn(
                      "relative h-full overflow-hidden rounded-[18px] border p-3 transition",
                      done
                        ? "border-volt/35 bg-[linear-gradient(140deg,rgba(214,255,75,0.14),rgba(21,23,31,0.6))]"
                        : "border-line/80 bg-surface/40",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "grid h-8 w-8 shrink-0 place-items-center rounded-xl border text-[13px] font-bold",
                          done ? "border-volt/50 bg-volt/15 text-volt" : "border-line bg-surface-2 text-muted",
                        )}
                      >
                        {done ? a.icon : <IconLock width={13} height={13} />}
                      </span>
                      <div className="min-w-0">
                        <p className={cn("truncate text-[12px] font-extrabold", done ? "text-cream" : "text-muted")}>
                          {a.title}
                        </p>
                        <p className="truncate font-mono text-[9px] uppercase tracking-[0.1em] text-muted/70">
                          {done ? "разблокировано" : `${a.value}/${a.target}`}
                        </p>
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-2 text-[11px] leading-snug text-muted">{a.desc}</p>
                    {!done && (
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-black/40">
                        <div
                          className="h-full rounded-full bg-surface-3"
                          style={{ width: `${Math.min(100, (a.value / a.target) * 100)}%` }}
                        />
                      </div>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* my channels */}
        {myChannels.length > 0 && (
          <section className="mt-5">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">мои каналы</h2>
            <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
              {myChannels.map((c) => (
                <Link
                  key={c.id}
                  href={`/channel/${c.id}`}
                  className="flex shrink-0 items-center gap-2 rounded-2xl border border-line bg-surface/60 px-3 py-2 transition hover:border-iris/45"
                >
                  <span className="text-[15px]">{c.icon}</span>
                  <span className="text-[12px] font-bold text-cream">{c.name}</span>
                  <span className="font-mono text-[9.5px] text-muted tnum">
                    {state.topics.filter((t) => t.channelId === c.id).length}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* tabs */}
        <div className="relative mt-6 grid grid-cols-2 rounded-full border border-line bg-surface/70 p-1">
          <span
            aria-hidden
            className="absolute inset-y-1 rounded-full bg-surface-3 transition-transform duration-[380ms] [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]"
            style={{ width: "calc(50% - 4px)", left: 4, transform: `translateX(${tab === "notifications" ? "100%" : "0%"})` }}
          />
          {(
            [
              { key: "topics", label: "Мои темы", count: myTopics.length },
              { key: "notifications", label: "Уведомления", count: unread },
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
              {t.count > 0 && (
                <span className="ml-1.5 font-mono text-[10px] text-volt tnum">{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {tab === "topics" ? (
          <div className="mt-3 space-y-3">
            {myTopics.map((topic, i) => (
              <Reveal key={topic.id} delay={Math.min(i, 5) * 50}>
                <TopicCard topic={topic} showChannel />
              </Reveal>
            ))}
            {myTopics.length === 0 && (
              <div className="rounded-[22px] border border-dashed border-line px-5 py-10 text-center">
                <p className="font-display text-[15px] font-bold text-cream">Твоих тем пока нет</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                  Выбери канал и расскажи, что тебя цепляет. Первая тема даст +15 XP и награду «Первый пост».
                </p>
                <button
                  onClick={() => openSheet({ name: "topicForm" })}
                  className="mx-auto mt-4 rounded-full bg-volt px-4 py-2.5 text-[12.5px] font-extrabold text-ink transition active:scale-95"
                >
                  Создать тему
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-3">
            {notifs.length > 0 && (
              <button
                onClick={readAllNotifs}
                className="mb-2.5 flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-surface/60 px-4 py-2.5 text-[12px] font-bold text-muted transition hover:text-cream"
              >
                <IconCheck width={14} height={14} /> Прочитать все ({unread})
              </button>
            )}
            <div className="space-y-2">
              {notifs.map((n, i) => (
                <Reveal key={n.id} delay={Math.min(i, 6) * 40}>
                  <button
                    onClick={() => handleNotif(n)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-[18px] border p-3 text-left transition",
                      n.read
                        ? "border-line/70 bg-surface/35"
                        : "border-iris/35 bg-[linear-gradient(120deg,rgba(122,108,255,0.14),rgba(21,23,31,0.5))]",
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-8 w-8 shrink-0 place-items-center rounded-xl border",
                        n.read ? "border-line bg-surface-2 text-muted" : "border-iris/45 bg-iris/15 text-[#b6adff]",
                      )}
                    >
                      {KIND_ICON[n.kind] ?? <IconBell width={15} height={15} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-semibold leading-snug text-cream">
                        {n.text}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
                        <span suppressHydrationWarning>{timeAgo(n.createdAt)}</span>
                        {n.channelId && channelById.get(n.channelId) && (
                          <>
                            · <span>#{channelById.get(n.channelId)?.name}</span>
                          </>
                        )}
                        {!n.read && <span className="text-volt">новое</span>}
                      </span>
                    </span>
                    {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-volt blink" />}
                  </button>
                </Reveal>
              ))}
              {notifs.length === 0 && (
                <p className="rounded-[22px] border border-dashed border-line px-5 py-10 text-center text-[12.5px] text-muted">
                  Уведомлений пока нет. Они появятся, когда клуб отреагирует на твои темы.
                </p>
              )}
            </div>
          </div>
        )}

        {/* account */}
        <section className="mt-6 space-y-2">
          <button
            onClick={() => openSheet({ name: "profileForm" })}
            className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface/50 px-4 py-3 text-left text-[13px] font-bold text-cream transition hover:border-iris/45"
          >
            <IconEdit width={16} height={16} className="text-muted" /> Редактировать профиль
          </button>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface/50 px-4 py-3 text-left text-[13px] font-bold text-cream transition hover:border-flame/45"
          >
            <IconLogout width={16} height={16} className="text-muted" /> Выйти из аккаунта
          </button>
          <button
            onClick={resetDemo}
            className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-line px-4 py-3 text-left text-[12.5px] font-semibold text-muted transition hover:border-amber/45 hover:text-amber"
          >
            <IconSpark width={16} height={16} /> Сбросить и вернуть демо-данные
          </button>
          <p className="pt-2 text-center font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.14em] text-muted/60">
            тотклуб · данные хранятся локально на устройстве
          </p>
        </section>
      </div>
    </main>
  );
}
