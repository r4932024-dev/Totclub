"use client";

import type { ColorKey, User } from "@/lib/types";
import { COLOR_GRAD, COLOR_HEX, cn, levelOf } from "@/lib/utils";

export function Avatar({
  icon,
  color,
  size = 40,
  level,
  ring = false,
  className,
  square = false,
}: {
  icon: string;
  color: ColorKey;
  size?: number;
  level?: number;
  ring?: boolean;
  className?: string;
  square?: boolean;
}) {
  return (
    <span
      className={cn("relative inline-flex shrink-0 select-none", className)}
      style={{ width: size, height: size }}
    >
      <span
        className={cn(
          "grid place-items-center overflow-hidden",
          square ? "rounded-[30%]" : "rounded-full",
          ring && "ring-2 ring-white/15",
        )}
        style={{
          width: size,
          height: size,
          background: COLOR_GRAD[color],
          boxShadow: `0 6px 18px -8px ${COLOR_HEX[color]}`,
        }}
      >
        <span style={{ fontSize: Math.round(size * 0.5), lineHeight: 1 }}>{icon}</span>
      </span>
      {typeof level === "number" && (
        <span
          className="absolute -bottom-1 -right-1 grid place-items-center rounded-full border border-ink bg-surface-2 font-mono text-[9px] font-bold leading-none text-volt"
          style={{ width: Math.max(17, size * 0.42), height: Math.max(17, size * 0.42) }}
          title={`Уровень ${level}`}
        >
          {level}
        </span>
      )}
    </span>
  );
}

export function UserAvatar({
  user,
  size = 40,
  withLevel = false,
  ring = false,
  className,
}: {
  user: User | undefined;
  size?: number;
  withLevel?: boolean;
  ring?: boolean;
  className?: string;
}) {
  if (!user) {
    return (
      <span
        className={cn("inline-grid place-items-center rounded-full bg-surface-3 text-muted", className)}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
      >
        ?
      </span>
    );
  }
  return (
    <Avatar
      icon={user.icon}
      color={user.color}
      size={size}
      ring={ring}
      className={className}
      level={withLevel ? levelOf(user.xp) : undefined}
    />
  );
}

export function ChannelAvatar({
  icon,
  color,
  size = 44,
  className,
}: {
  icon: string;
  color: ColorKey;
  size?: number;
  className?: string;
}) {
  return <Avatar icon={icon} color={color} size={size} square className={className} />;
}
