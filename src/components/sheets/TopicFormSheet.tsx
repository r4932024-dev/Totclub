"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { TOPIC_KINDS, type TopicKind } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ChannelAvatar } from "@/components/Avatar";
import { Field, PrimaryButton, Sheet, inputClass } from "@/components/Sheet";
import { IconCheck, IconSpark } from "@/components/Icons";

const TITLE_MAX = 90;
const BODY_MAX = 600;

export function TopicFormSheet() {
  const { sheet, closeSheet, state, me, createTopic, updateTopic, toast } = useStore();
  const active = sheet?.name === "topicForm" ? sheet : null;
  const editing = active?.topicId ? state.topics.find((t) => t.id === active.topicId) ?? null : null;

  const [channelId, setChannelId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [kind, setKind] = useState<TopicKind>("Обсуждение");
  const [skill, setSkill] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    if (editing) {
      setChannelId(editing.channelId);
      setTitle(editing.title);
      setBody(editing.body);
      setKind(editing.kind);
      setSkill(editing.skill ?? "");
    } else {
      setChannelId(active.channelId ?? state.channels[0]?.id ?? "");
      setTitle("");
      setBody("");
      setKind("Обсуждение");
      setSkill("");
    }
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.topicId, active?.channelId, sheet?.name]);

  function submit() {
    if (!me) return;
    if (title.trim().length < 5) return setError("Название темы — минимум 5 символов");
    if (body.trim().length < 10) return setError("Опиши тему подробнее — минимум 10 символов");
    if (!channelId) return setError("Выбери канал");
    if (editing) {
      updateTopic(editing.id, { title: title.trim(), body: body.trim(), kind, skill: skill.trim() || undefined, channelId });
    } else {
      const created = createTopic({ channelId, title, body, kind, skill });
      if (created) {
        const channel = state.channels.find((c) => c.id === channelId);
        toast({
          text: "Тема в ленте",
          hint: channel ? `Канал «${channel.name}» уже видит твой пост` : undefined,
          tone: "aqua",
          icon: "✦",
        });
      }
    }
    closeSheet();
  }

  return (
    <Sheet
      open={sheet?.name === "topicForm"}
      onClose={closeSheet}
      size="tall"
      title={editing ? "Редактировать тему" : "Новая тема"}
      subtitle={
        editing
          ? "Изменения сразу появятся в ленте и в канале"
          : "Расскажи клубу, что тебя зацепило. Публикация приносит +15 XP."
      }
      footer={
        <div className="pb-1">
          {error && (
            <p className="mb-2.5 rounded-xl border border-flame/40 bg-flame/10 px-3 py-2.5 text-[12.5px] font-semibold text-flame">
              {error}
            </p>
          )}
          <PrimaryButton onClick={submit} tone={editing ? "iris" : "volt"}>
            {editing ? (
              <>
                <IconCheck width={17} height={17} /> Сохранить изменения
              </>
            ) : (
              <>
                <IconSpark width={17} height={17} /> Опубликовать (+15 XP)
              </>
            )}
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-5">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Канал</p>
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
            {state.channels.map((c) => (
              <button
                key={c.id}
                onClick={() => setChannelId(c.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-2xl border py-2 pl-2 pr-3 transition active:scale-95",
                  channelId === c.id
                    ? "border-volt/60 bg-volt/10"
                    : "border-line bg-surface/70 hover:border-muted/40",
                )}
              >
                <ChannelAvatar icon={c.icon} color={c.color} size={28} />
                <span className="text-left">
                  <span className="block text-[12px] font-bold text-cream">{c.name}</span>
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-muted">
                    {c.category}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <Field label="Название темы" counter={`${title.length}/${TITLE_MAX}`}>
          <input
            className={inputClass}
            value={title}
            maxLength={TITLE_MAX}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Например: Меняю монтаж видео на уроки физики"
          />
        </Field>

        <Field label="Описание" counter={`${body.length}/${BODY_MAX}`} hint="Что предлагаешь, кому это нужно и когда удобно встретиться.">
          <textarea
            className={cn(inputClass, "min-h-[132px] resize-none rounded-2xl leading-relaxed")}
            value={body}
            maxLength={BODY_MAX}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Расскажи детали…"
          />
        </Field>

        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Формат</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {TOPIC_KINDS.map((k) => (
              <button
                key={k}
                onClick={() => setKind(k)}
                className={cn(
                  "rounded-xl border px-2 py-2.5 text-[11.5px] font-bold leading-tight transition active:scale-95",
                  kind === k
                    ? "border-iris/60 bg-iris/15 text-[#c3bcff]"
                    : "border-line bg-surface/70 text-muted hover:text-cream",
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        {kind !== "Обсуждение" && (
          <Field label="Навык / тег" hint="Например: python, гитара ↔ english, олимпиадная физика">
            <input
              className={inputClass}
              value={skill}
              maxLength={32}
              onChange={(e) => setSkill(e.target.value)}
              placeholder="какой навык"
            />
          </Field>
        )}
      </div>
    </Sheet>
  );
}
