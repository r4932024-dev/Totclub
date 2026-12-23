"use client";

import { useStore } from "@/lib/store";
import { Sheet } from "@/components/Sheet";
import { IconTrash } from "@/components/Icons";
import { SignInSheet } from "./SignInSheet";
import { TopicCommentsSheet } from "./TopicCommentsSheet";
import { TopicFormSheet } from "./TopicFormSheet";
import { ChannelFormSheet } from "./ChannelFormSheet";
import { ProfileFormSheet } from "./ProfileFormSheet";

export function ConfirmSheet() {
  const { sheet, closeSheet } = useStore();
  const active = sheet?.name === "confirm" ? sheet : null;
  return (
    <Sheet
      open={Boolean(active)}
      onClose={closeSheet}
      title={active?.title}
      tone="danger"
      footer={
        <div className="grid grid-cols-2 gap-2 pb-1">
          <button
            onClick={closeSheet}
            className="rounded-2xl border border-line bg-surface px-4 py-3.5 text-[14px] font-bold text-cream transition hover:bg-surface-2 active:scale-[0.98]"
          >
            Отмена
          </button>
          <button
            onClick={() => {
              active?.onConfirm();
              closeSheet();
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-flame px-4 py-3.5 text-[14px] font-extrabold text-white transition hover:bg-[#ff7d54] active:scale-[0.98]"
          >
            <IconTrash width={16} height={16} />
            {active?.confirmLabel ?? "Удалить"}
          </button>
        </div>
      }
    >
      <p className="text-[13.5px] leading-relaxed text-muted">{active?.text}</p>
    </Sheet>
  );
}

export function SheetHost() {
  return (
    <>
      <SignInSheet />
      <TopicCommentsSheet />
      <TopicFormSheet />
      <ChannelFormSheet />
      <ProfileFormSheet />
      <ConfirmSheet />
    </>
  );
}
