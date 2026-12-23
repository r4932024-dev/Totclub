"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import type { Channel } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";
import { ChannelAvatar } from "./Avatar";
import { IconChevronDown, IconUsers } from "./Icons";

export function ChannelRow({ channel, variant = "row" }: { channel: Channel; variant?: "row" | "chat" }) {
  const { state, me, toggleJoin } = useStore();
  const topics = state.topics.filter((t) => t.channelId === channel.id);
  const last = topics.slice().sort((a, b) => b.createdAt - a.createdAt)[0];
  const joined = Boolean(me && channel.memberIds.includes(me.id));

  return (
    <Link
      href={`/channel/${channel.id}`}
      className={cn(
        "group relative flex items-center gap-3 overflow-hidden rounded-[20px] border border-line/80 bg-surface/60 p-3 transition hover:border-iris/40 hover:bg-surface",
        variant === "chat" && "py-3.5",
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-[3px] opacity-70 transition-all group-hover:opacity-100"
        style={{ background: `linear-gradient(180deg, transparent, currentColor, transparent)` }}
      />
      <ChannelAvatar icon={channel.icon} color={channel.color} size={variant === "chat" ? 46 : 44} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[14px] font-extrabold text-cream">{channel.name}</span>
          <span className="shrink-0 rounded-md border border-line bg-surface-2 px-1.5 py-px font-mono text-[9px] uppercase tracking-wider text-muted">
            {channel.category}
          </span>
          {joined && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-volt blink" />}
        </div>
        <p className="mt-0.5 truncate text-[12px] text-muted">
          {variant === "chat" && last
            ? `${last.title}`
            : channel.description}
        </p>
        <div className="mt-1 flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted/80">
          <span className="inline-flex items-center gap-1">
            <IconUsers width={12} height={12} /> {channel.memberIds.length}
          </span>
          <span className="tnum">{topics.length} тем</span>
          {last && (
            <span suppressHydrationWarning className="truncate normal-case tracking-normal">
              · {timeAgo(last.createdAt)}
            </span>
          )}
        </div>
      </div>
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!me) return;
          toggleJoin(channel.id);
        }}
        className={cn(
          "hidden shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition active:scale-95 sm:block",
          joined
            ? "border-line bg-surface-2 text-muted hover:text-cream"
            : "border-volt/50 bg-volt/10 text-volt hover:bg-volt/20",
        )}
      >
        {joined ? "Выйти" : "Вступить"}
      </button>
      <IconChevronDown
        width={16}
        height={16}
        className="-rotate-90 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-cream"
      />
    </Link>
  );
}
