"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { AVATAR_ICONS, COLOR_KEYS, type ColorKey } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/Avatar";
import { Field, PrimaryButton, Sheet, inputClass } from "@/components/Sheet";
import { ScrambleText } from "@/components/Motion";
import { IconLock, IconSpark } from "@/components/Icons";

export function SignInSheet() {
  const { state, sheet, closeSheet, signIn, signUp, quickSignIn, continueAsGuest } = useStore();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [nick, setNick] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("");
  const [icon, setIcon] = useState(AVATAR_ICONS[0]);
  const [color, setColor] = useState<ColorKey>("volt");
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);

  const open = sheet?.name === "signin";
  const demoUsers = state.users.filter((u) => !u.guest).slice(0, 6);

  function fail(message: string) {
    setError(message);
    setShake((s) => s + 1);
  }

  function submit() {
    setError(null);
    const result =
      mode === "in"
        ? signIn(nick, password)
        : signUp({ nick, name, password, icon, color, grade });
    if (!result.ok) fail(result.error ?? "Что-то пошло не так");
    else closeSheet();
  }

  return (
    <Sheet
      open={open}
      onClose={() => {
        if (!state.sessionUserId) continueAsGuest();
        closeSheet();
      }}
      size="tall"
    >
      <div className="relative mx-auto flex min-h-full w-full max-w-[440px] flex-col px-1 pb-6">
        {/* brand block */}
        <div className="relative mt-2 overflow-hidden rounded-[26px] border border-line bg-surface/60 p-5">
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" />
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-volt/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-14 -left-8 h-40 w-40 rounded-full bg-iris/25 blur-3xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-volt/35 bg-volt/10 px-2.5 py-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-volt">
              <IconLock width={12} height={12} /> закрытый клуб
            </span>
            <h1 className="font-display mt-3 text-[30px] font-extrabold leading-[0.95] text-cream">
              <ScrambleText text="ТОТ" />
              <span className="text-volt">
                <ScrambleText text="КЛУБ" duration={1100} />
              </span>
            </h1>
            <p className="mt-2.5 max-w-[300px] text-[13px] leading-relaxed text-muted">
              Внутришкольная платформа: темы по интересам, обмен навыками, уровни и репутация.
              Посторонних нет — только свои.
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              <span className="rounded-lg border border-line bg-surface-2 px-2 py-1">
                {state.channels.length} каналов
              </span>
              <span className="rounded-lg border border-line bg-surface-2 px-2 py-1">
                {state.topics.length} тем
              </span>
              <span className="rounded-lg border border-line bg-surface-2 px-2 py-1">
                {state.comments.length} реплик
              </span>
            </div>
          </div>
        </div>

        {/* mode switch */}
        <div className="relative mt-5 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-surface p-1">
          {(["in", "up"] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                setError(null);
              }}
              className={cn(
                "rounded-xl py-2.5 text-[13px] font-extrabold transition",
                mode === m ? "bg-surface-3 text-cream" : "text-muted hover:text-cream",
              )}
            >
              {m === "in" ? "Вход" : "Регистрация"}
            </button>
          ))}
        </div>

        <div key={shake} className={cn(error && "shake")}>
          {mode === "up" && (
            <div className="mt-5 rounded-[22px] border border-line bg-surface/50 p-4">
              <div className="flex items-center gap-4">
                <Avatar icon={icon} color={color} size={62} ring />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    твой аватар
                  </p>
                  <p className="mt-1 text-[12px] leading-snug text-muted/80">
                    Выбери символ и цвет — так тебя узнают в ленте.
                  </p>
                </div>
              </div>
              <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1">
                {AVATAR_ICONS.map((i) => (
                  <button
                    key={i}
                    onClick={() => setIcon(i)}
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-base transition",
                      icon === i
                        ? "border-volt bg-volt/15"
                        : "border-line bg-surface-2 hover:border-muted/40",
                    )}
                  >
                    {i}
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-1.5">
                {COLOR_KEYS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    aria-label={`Цвет ${c}`}
                    className={cn(
                      "h-7 flex-1 rounded-lg border-2 transition",
                      color === c ? "border-cream scale-105" : "border-transparent opacity-70",
                    )}
                    style={{
                      backgroundImage:
                        c === "flame"
                          ? "linear-gradient(140deg,#ff9a4d,#ff3d6e)"
                          : c === "volt"
                            ? "linear-gradient(140deg,#f2ff7a,#54d67a)"
                            : c === "iris"
                              ? "linear-gradient(140deg,#a79bff,#5140e6)"
                              : c === "aqua"
                                ? "linear-gradient(140deg,#6ff5e2,#1b93c9)"
                                : c === "rose"
                                  ? "linear-gradient(140deg,#ffa8ca,#e0337c)"
                                  : c === "amber"
                                    ? "linear-gradient(140deg,#ffdd7a,#ff8a00)"
                                    : c === "sky"
                                      ? "linear-gradient(140deg,#9ad6ff,#2f6cf0)"
                                      : "linear-gradient(140deg,#d3ff9c,#22b468)",
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 space-y-3.5">
            {mode === "up" && (
              <>
                <Field label="Имя и фамилия">
                  <input
                    className={inputClass}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Например, Катя Морозова"
                  />
                </Field>
                <Field label="Класс">
                  <input
                    className={inputClass}
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    placeholder="10 «А»"
                  />
                </Field>
              </>
            )}
            <Field
              label="Ник"
              hint={mode === "in" ? "Например: alisa.pro — данные участников уже в клубе" : "От 3 символов, без пробелов"}
            >
              <input
                className={inputClass}
                value={nick}
                onChange={(e) => setNick(e.target.value)}
                placeholder="@твой_ник"
                autoCapitalize="none"
              />
            </Field>
            <Field label="Пароль клуба" hint={mode === "in" ? "У демо-участников пароль: клуб" : "Минимум 4 символа"}>
              <input
                className={inputClass}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
                type="password"
                onKeyDown={(e) => {
                  if (e.key === "Enter") submit();
                }}
              />
            </Field>

            {error && (
              <p className="rounded-xl border border-flame/40 bg-flame/10 px-3 py-2.5 text-[12.5px] font-semibold text-flame">
                {error}
              </p>
            )}

            <PrimaryButton onClick={submit} tone={mode === "in" ? "volt" : "iris"}>
              <IconSpark width={17} height={17} />
              {mode === "in" ? "Войти в клуб" : "Создать аккаунт"}
            </PrimaryButton>
          </div>
        </div>

        {/* quick demo entrance */}
        <div className="mt-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            быстрый вход как участник
          </p>
          <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto pb-1">
            {demoUsers.map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  quickSignIn(u.id);
                  closeSheet();
                }}
                className="group flex shrink-0 items-center gap-2 rounded-2xl border border-line bg-surface/70 py-2 pl-2 pr-3.5 transition hover:border-aqua/50 hover:bg-surface-2 active:scale-95"
              >
                <Avatar icon={u.icon} color={u.color} size={30} />
                <span className="text-left">
                  <span className="block text-[12px] font-bold text-cream">{u.name.split(" ")[0]}</span>
                  <span className="block font-mono text-[9.5px] text-muted">Ур. {Math.floor(u.xp / 100) + 1}</span>
                </span>
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              continueAsGuest();
              closeSheet();
            }}
            className="mt-4 w-full rounded-xl border border-dashed border-line px-4 py-3 text-[12.5px] font-semibold text-muted transition hover:border-muted/50 hover:text-cream"
          >
            Просто посмотреть ленту →
          </button>
          <p className="mt-4 text-center text-[11px] leading-relaxed text-muted/70">
            Аккаунт, темы, голоса и XP хранятся локально в этом браузере (localStorage).
            Сервер и внешние базы не подключаются.
          </p>
        </div>
      </div>
    </Sheet>
  );
}
