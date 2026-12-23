export type ID = string;

export type ColorKey =
  | "flame"
  | "volt"
  | "iris"
  | "aqua"
  | "rose"
  | "amber"
  | "sky"
  | "lime";

export interface User {
  id: ID;
  nick: string;
  name: string;
  icon: string;
  color: ColorKey;
  bio: string;
  role: string;
  grade: string;
  xp: number;
  reputation: number;
  streak: number;
  password: string | null;
  createdAt: number;
  guest?: boolean;
}

export interface Channel {
  id: ID;
  name: string;
  category: string;
  icon: string;
  color: ColorKey;
  description: string;
  ownerId: ID;
  memberIds: ID[];
  createdAt: number;
}

export type TopicKind = "Обсуждение" | "Делюсь навыком" | "Ищу напарника";

export interface Topic {
  id: ID;
  channelId: ID;
  authorId: ID;
  title: string;
  body: string;
  kind: TopicKind;
  skill?: string;
  baseScore: number;
  votes: Record<ID, 1 | -1>;
  createdAt: number;
  editedAt: number | null;
  pinned?: boolean;
}

export interface Comment {
  id: ID;
  topicId: ID;
  authorId: ID;
  body: string;
  replyToId: ID | null;
  createdAt: number;
}

export type NotifKind =
  | "like"
  | "dislike"
  | "comment"
  | "reply"
  | "topic"
  | "level"
  | "award"
  | "channel"
  | "system";

export interface Notif {
  id: ID;
  userId: ID;
  kind: NotifKind;
  text: string;
  topicId?: ID | null;
  channelId?: ID | null;
  actorId?: ID | null;
  read: boolean;
  createdAt: number;
}

export interface State {
  version: number;
  users: User[];
  channels: Channel[];
  topics: Topic[];
  comments: Comment[];
  notifs: Notif[];
  sessionUserId: ID | null;
  recentSearches: string[];
  simStep: number;
}

export const TOPIC_KINDS: TopicKind[] = ["Обсуждение", "Делюсь навыком", "Ищу напарника"];

export const CHANNEL_CATEGORIES = [
  "Учёба",
  "Спорт",
  "Технологии",
  "Творчество",
  "Нетворк",
  "Игры",
  "Школьная жизнь",
];

export const AVATAR_ICONS = [
  "🦊",
  "🐼",
  "🦉",
  "🐺",
  "🦁",
  "🐸",
  "🦄",
  "🐙",
  "🦖",
  "🐝",
  "🚀",
  "⚡",
  "🎧",
  "🏀",
  "🎨",
  "📚",
  "💻",
  "🎸",
  "🔭",
  "🧩",
];

export const COLOR_KEYS: ColorKey[] = [
  "flame",
  "volt",
  "iris",
  "aqua",
  "rose",
  "amber",
  "sky",
  "lime",
];
