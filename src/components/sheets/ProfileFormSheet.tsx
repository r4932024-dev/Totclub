"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { AVATAR_ICONS, COLOR_KEYS, type ColorKey } from "@/lib/types";
import { COLOR_GRAD, cn, levelOf, levelTitle } from "@/lib/utils";
import { Avatar } from "@/components/Avatar";
import { Field, PrimaryButton, Sheet, inputClass } from "@/components/Sheet";
import { IconCheck } from "@/components/Icons";

const ROLES = ["Ученик", "Ментор", "Организатор"];

export function ProfileFormSheet() {
  const { sheet, closeSheet, me, updateProfile } = useStore();
  const open = sheet?.name === "profileForm";

  const [nick, setNick] = useState("");
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [grade, setGrade] = useState("");
  const [role, setRole] = useState(ROLES[0]);
  const [icon, setIcon] = useState(AVATAR_ICONS[0]);
  const [color, setColor] = useState<ColorKey>("flame");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !me) return;
    setNick(me.nick);
    setName(me.name);
    setBio(me.bio);
    setGrade(me.grade);
    setRole(ROLES.includes(me.role) ? me.role : ROLES[0]);
    setIcon(me.icon);
    setColor(me.color);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, me?.id]);

  function submit() {
    if (!me) return;
    const cleanNick = nick.trim();
    if (cleanNick.length < 3) return setError("Ник — минимум 3 символа");
    if (!name.trim()) return setError("Имя не может быть пустым");
    updateProfile({
      nick: cleanNick.startsWith("@") ? cleanNick : `@${cleanNick}`,
      name: name.trim(),
      bio: bio.trim().slice(0, 140),
      grade: grade.trim() || "—",
      role,
      icon,
      color,
    });
    closeSheet();
  }

  if (!me) return null;

  return (
    <Sheet
      open={open}
      onClose={closeSheet}
      size="tall"
      title="Мой профиль"
      subtitle={`Ур. ${levelOf(me.xp)} «${levelTitle(levelOf(me.xp))}» · ${me.xp} XP · репутация ${me.reputation}`}
      footer={
        <div className="pb-1">
          {error && (
            <p className="mb-2.5 rounded-xl border border-flame/40 bg-flame/10 px-3 py-2.5 text-[12.5px] font-semibold text-flame">
              {error}
            </p>
          )}
          <PrimaryButton onClick={submit} tone="iris">
            <IconCheck width={17} height={17} /> Сохранить профиль
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-col items-center">
          <Avatar icon={icon} color={color} size={86} ring level={levelOf(me.xp)} />
          <div className="no-scrollbar mt-3 flex max-w-full gap-1.5 overflow-x-auto pb-1">
            {AVATAR_ICONS.map((i) => (
              <button
                key={i}
                onClick={() => setIcon(i)}
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-base transition active:scale-90",
                  icon === i ? "border-volt bg-volt/15" : "border-line bg-surface hover:border-muted/40",
                )}
              >
                {i}
              </button>
            ))}
          </div>
          <div className="mt-2.5 flex gap-2">
            {COLOR_KEYS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                aria-label={`Цвет ${c}`}
                className={cn(
                  "h-7 w-7 rounded-lg border-2 transition active:scale-90",
                  color === c ? "border-cream scale-110" : "border-transparent opacity-65",
                )}
                style={{ backgroundImage: COLOR_GRAD[c] }}
              />
            ))}
          </div>
        </div>

        <Field label="Ник">
          <input className={inputClass} value={nick} onChange={(e) => setNick(e.target.value)} />
        </Field>
        <Field label="Имя и фамилия">
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Класс">
            <input
              className={inputClass}
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              placeholder="10 «А»"
            />
          </Field>
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Роль</p>
            <div className="mt-1.5 flex gap-1.5">
              {ROLES.map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={cn(
                    "flex-1 rounded-xl border px-1 py-3 text-[11px] font-bold leading-tight transition active:scale-95",
                    role === r
                      ? "border-volt/60 bg-volt/12 text-volt"
                      : "border-line bg-surface/70 text-muted hover:text-cream",
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
        <Field label="О себе" counter={`${bio.length}/140`}>
          <textarea
            className={cn(inputClass, "min-h-[84px] resize-none rounded-2xl leading-relaxed")}
            value={bio}
            maxLength={140}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Чем занимаешься и чему готов научить"
          />
        </Field>
      </div>
    </Sheet>
  );
}
