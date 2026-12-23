import type { ColorKey, State, Topic, User } from "./types";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export const COLOR_HEX: Record<ColorKey, string> = {
  flame: "#ff6a3d",
  volt: "#d6ff4b",
  iris: "#7a6cff",
  aqua: "#35e0d0",
  rose: "#ff7ab0",
  amber: "#ffb03a",
  sky: "#6bb6ff",
  lime: "#9be86b",
};

export const COLOR_GRAD: Record<ColorKey, string> = {
  flame: "linear-gradient(140deg,#ff9a4d 0%,#ff3d6e 100%)",
  volt: "linear-gradient(140deg,#f2ff7a 0%,#54d67a 100%)",
  iris: "linear-gradient(140deg,#a79bff 0%,#5140e6 100%)",
  aqua: "linear-gradient(140deg,#6ff5e2 0%,#1b93c9 100%)",
  rose: "linear-gradient(140deg,#ffa8ca 0%,#e0337c 100%)",
  amber: "linear-gradient(140deg,#ffdd7a 0%,#ff8a00 100%)",
  sky: "linear-gradient(140deg,#9ad6ff 0%,#2f6cf0 100%)",
  lime: "linear-gradient(140deg,#d3ff9c 0%,#22b468 100%)",
};

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
}

export function levelOf(xp: number) {
  return Math.max(1, Math.floor(Math.max(0, xp) / 100) + 1);
}

export function xpIntoLevel(xp: number) {
  return Math.max(0, xp) % 100;
}

export function xpToNext(xp: number) {
  return 100 - xpIntoLevel(xp);
}

export function levelTitle(level: number) {
  if (level >= 7) return "Легенда клуба";
  if (level >= 5) return "Наставник";
  if (level >= 4) return "Активист";
  if (level >= 3) return "Свой человек";
  if (level >= 2) return "Участник";
  return "Новичок";
}

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export function plural(n: number, one: string, few: string, many: string) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}

export function timeAgo(ts: number, now: number = Date.now()) {
  const diff = Math.max(0, now - ts);
  if (diff < 45_000) return "только что";
  if (diff < HOUR) {
    const m = Math.round(diff / MIN);
    return `${m} ${plural(m, "минуту", "минуты", "минут")} назад`;
  }
  if (diff < DAY) {
    const h = Math.round(diff / HOUR);
    return `${h} ${plural(h, "час", "часа", "часов")} назад`;
  }
  if (diff < 2 * DAY) return "вчера";
  if (diff < 7 * DAY) {
    const d = Math.round(diff / DAY);
    return `${d} ${plural(d, "день", "дня", "дней")} назад`;
  }
  return new Date(ts).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
}

export function clockTime(ts: number) {
  return new Date(ts).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

export function topicScore(topic: Topic) {
  let sum = topic.baseScore;
  for (const key of Object.keys(topic.votes)) sum += topic.votes[key];
  return sum;
}

export function myVote(topic: Topic, userId: string | null) {
  if (!userId) return 0;
  return topic.votes[userId] ?? 0;
}

export function commentsCount(state: State, topicId: string) {
  return state.comments.reduce((acc, c) => (c.topicId === topicId ? acc + 1 : acc), 0);
}

export function mapById<T extends { id: string }>(items: T[]) {
  const out = new Map<string, T>();
  for (const item of items) out.set(item.id, item);
  return out;
}

export interface Award {
  id: string;
  title: string;
  desc: string;
  icon: string;
  value: number;
  target: number;
  tone: ColorKey;
}

export function computeAwards(user: User, state: State): Award[] {
  const myTopics = state.topics.filter((t) => t.authorId === user.id);
  const myComments = state.comments.filter((c) => c.authorId === user.id);
  const upvotes = myTopics.reduce(
    (acc, t) => acc + Math.max(0, topicScore(t)),
    0,
  );
  const ownedChannels = state.channels.filter((c) => c.ownerId === user.id).length;
  const replies = myComments.filter((c) => c.replyToId).length;
  const level = levelOf(user.xp);

  return [
    {
      id: "first_post",
      title: "Первый пост",
      desc: "Опубликуй свою первую тему",
      icon: "✦",
      value: myTopics.length,
      target: 1,
      tone: "flame",
    },
    {
      id: "talker",
      title: "Душа обсуждения",
      desc: "Оставь 5 комментариев",
      icon: "◗",
      value: myComments.length,
      target: 5,
      tone: "aqua",
    },
    {
      id: "respected",
      title: "Уважают",
      desc: "Набери 20 очков за темы",
      icon: "★",
      value: upvotes,
      target: 20,
      tone: "volt",
    },
    {
      id: "mentor",
      title: "Обмен навыками",
      desc: "3 темы «Делюсь навыком»",
      icon: "⇄",
      value: myTopics.filter((t) => t.kind === "Делюсь навыком").length,
      target: 3,
      tone: "iris",
    },
    {
      id: "founder",
      title: "Основатель",
      desc: "Создай свой канал",
      icon: "◎",
      value: ownedChannels,
      target: 1,
      tone: "amber",
    },
    {
      id: "level3",
      title: "Уровень 3",
      desc: "Прокачайся до третьего уровня",
      icon: "▲",
      value: level,
      target: 3,
      tone: "rose",
    },
    {
      id: "replier",
      title: "В диалоге",
      desc: "Ответь на 3 комментария",
      icon: "↳",
      value: replies,
      target: 3,
      tone: "sky",
    },
    {
      id: "streak",
      title: "Неделя в клубе",
      desc: "Заходи 5 дней подряд",
      icon: "♨",
      value: user.streak,
      target: 5,
      tone: "flame",
    },
  ];
}

export function unlockedAwards(user: User, state: State) {
  return computeAwards(user, state).filter((a) => a.value >= a.target);
}

export function clampText(text: string, max: number) {
  return text.slice(0, max);
}

export function initialsOf(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
