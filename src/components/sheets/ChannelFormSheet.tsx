"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { AVATAR_ICONS, CHANNEL_CATEGORIES, COLOR_KEYS, type ColorKey } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/Avatar";
import { Field, PrimaryButton, Sheet, inputClass } from "@/components/Sheet";
import { IconCheck, IconSpark, IconTrash } from "@/components/Icons";
import { COLOR_GRAD } from "@/lib/utils";

export function ChannelFormSheet() {
  const { sheet, closeSheet, state, me, createChannel, updateChannel, openSheet, deleteChannel } = useStore();
  const active = sheet?.name === "channelForm" ? sheet : null;
  const editing = active?.channelId ? state.channels.find((c) => c.id === active.channelId) ?? null : null;

  const [name, setName] = useState("");
  const [category, setCategory] = useState(CHANNEL_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState(AVATAR_ICONS[10]);
  const [color, setColor] = useState<ColorKey>("iris");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    if (editing) {
      setName(editing.name);
      setCategory(editing.category);
      setDescription(editing.description);
      setIcon(editing.icon);
      setColor(editing.color);
    } else {
      setName("");
      setCategory(CHANNEL_CATEGORIES[0]);
      setDescription("");
      setIcon(AVATAR_ICONS[10]);
      setColor("iris");
    }
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.channelId, sheet?.name]);

  function submit() {
    if (!me) return;
    if (name.trim().length < 3) return setError("Название канала — минимум 3 символа");
    if (
      !editing &&
      state.channels.some((c) => c.name.toLowerCase() === name.trim().toLowerCase())
    )
      return setError("Канал с таким названием уже есть");

    if (editing) {
      updateChannel(editing.id, {
        name: name.trim(),
        category,
        description: description.trim(),
        icon,
        color,
      });
    } else {
      createChannel({ name, category, description, icon, color });
    }
    closeSheet();
  }

  return (
    <Sheet
      open={sheet?.name === "channelForm"}
      onClose={closeSheet}
      size="full"
      title={editing ? "Настройки канала" : "Новый канал"}
      subtitle={editing ? editing.name : "Собери вокруг темы своих — создание канала даёт +20 XP"}
      footer={
        <div className="space-y-2 pb-1">
          {error && (
            <p className="rounded-xl border border-flame/40 bg-flame/10 px-3 py-2.5 text-[12.5px] font-semibold text-flame">
              {error}
            </p>
          )}
          <PrimaryButton onClick={submit} tone={editing ? "iris" : "volt"}>
            {editing ? (
              <>
                <IconCheck width={17} height={17} /> Сохранить канал
              </>
            ) : (
              <>
                <IconSpark width={17} height={17} /> Создать канал
              </>
            )}
          </PrimaryButton>
          {editing && me?.id === editing.ownerId && (
            <button
              onClick={() =>
                openSheet({
                  name: "confirm",
                  title: "Удалить канал?",
                  text: `Канал «${editing.name}» и все его темы исчезнут. Это действие нельзя отменить.`,
                  confirmLabel: "Удалить канал",
                  onConfirm: () => {
                    deleteChannel(editing.id);
                    closeSheet();
                  },
                })
              }
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-flame/35 px-5 py-3 text-[13.5px] font-bold text-flame transition hover:bg-flame/10 active:scale-[0.98]"
            >
              <IconTrash width={16} height={16} /> Удалить канал
            </button>
          )}
        </div>
      }
    >
      <div className="mx-auto flex max-w-[440px] flex-col items-center pb-6">
        <div className="relative mt-1 grid h-40 w-40 place-items-center">
          <span
            aria-hidden
            className="absolute inset-0 rounded-full opacity-45 blur-2xl"
            style={{ background: COLOR_GRAD[color] }}
          />
          <div className="relative">
            <Avatar icon={icon} color={color} size={104} ring square />
          </div>
        </div>

        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
          иконка канала
        </p>
        <div className="no-scrollbar mt-2 flex max-w-full gap-1.5 overflow-x-auto pb-1">
          {AVATAR_ICONS.map((i) => (
            <button
              key={i}
              onClick={() => setIcon(i)}
              aria-label={`Иконка ${i}`}
              className={cn(
                "grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-lg transition active:scale-90",
                icon === i ? "border-volt bg-volt/15" : "border-line bg-surface hover:border-muted/40",
              )}
            >
              {i}
            </button>
          ))}
        </div>

        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">цвет</p>
        <div className="mt-2 flex gap-2">
          {COLOR_KEYS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              aria-label={`Цвет ${c}`}
              className={cn(
                "h-8 w-8 rounded-xl border-2 transition active:scale-90",
                color === c ? "border-cream scale-110" : "border-transparent opacity-65",
              )}
              style={{ backgroundImage: COLOR_GRAD[c] }}
            />
          ))}
        </div>

        <div className="mt-6 w-full space-y-4">
          <Field label="Название" counter={`${name.length}/28`}>
            <input
              className={inputClass}
              value={name}
              maxLength={28}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например: Робототехника"
            />
          </Field>

          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
              Категория
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CHANNEL_CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-[12px] font-bold transition active:scale-95",
                    category === c
                      ? "border-volt/60 bg-volt/12 text-volt"
                      : "border-line bg-surface/70 text-muted hover:text-cream",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <Field label="Описание" counter={`${description.length}/160`} hint="Одно-два предложения: о чём канал и кого ищем.">
            <textarea
              className={cn(inputClass, "min-h-[96px] resize-none rounded-2xl leading-relaxed")}
              value={description}
              maxLength={160}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Что обсуждаем и зачем"
            />
          </Field>
        </div>
      </div>
    </Sheet>
  );
}
