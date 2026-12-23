"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { buildSeed } from "./seed";
import type {
  Channel,
  ColorKey,
  Comment,
  ID,
  Notif,
  NotifKind,
  State,
  Topic,
  TopicKind,
  User,
} from "./types";
import { computeAwards, levelOf, levelTitle, mapById, topicScore, uid } from "./utils";

const STORAGE_KEY = "totklub:state:v1";

/* ------------------------------------------------------------------ actions */

type Action =
  | { type: "hydrate"; state: State }
  | { type: "setSession"; userId: ID | null }
  | { type: "addUser"; user: User }
  | { type: "updateProfile"; userId: ID; patch: Partial<User> }
  | { type: "addChannel"; channel: Channel }
  | { type: "updateChannel"; id: ID; patch: Partial<Channel> }
  | { type: "deleteChannel"; id: ID }
  | { type: "toggleJoin"; channelId: ID; userId: ID }
  | { type: "addTopic"; topic: Topic }
  | { type: "updateTopic"; id: ID; patch: Partial<Topic> }
  | { type: "deleteTopic"; id: ID }
  | { type: "vote"; topicId: ID; userId: ID; value: 1 | -1 }
  | { type: "addComment"; comment: Comment }
  | { type: "deleteComment"; id: ID }
  | { type: "readNotif"; id: ID }
  | { type: "readAllNotifs"; userId: ID }
  | { type: "pushNotif"; notif: Notif }
  | { type: "pushSearch"; term: string }
  | { type: "sim"; step: number };

const XP = {
  topic: 15,
  comment: 5,
  reply: 5,
  channel: 20,
  receivedLike: 2,
};

function bump(state: State, userId: ID, xpDelta: number, repDelta: number): State {
  return {
    ...state,
    users: state.users.map((u) =>
      u.id === userId
        ? {
            ...u,
            xp: Math.max(0, u.xp + xpDelta),
            reputation: Math.max(0, u.reputation + repDelta),
          }
        : u,
    ),
  };
}

function withLevelNotif(state: State, userId: ID, beforeXp: number): State {
  const user = state.users.find((u) => u.id === userId);
  if (!user) return state;
  const before = levelOf(beforeXp);
  const after = levelOf(user.xp);
  if (after <= before) return state;
  const notif: Notif = {
    id: uid("n"),
    userId,
    kind: "level",
    text: `Новый уровень: Ур. ${after} «${levelTitle(after)}». Так держать!`,
    read: false,
    createdAt: Date.now(),
  };
  return { ...state, notifs: [notif, ...state.notifs] };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return action.state;

    case "setSession":
      return { ...state, sessionUserId: action.userId };

    case "addUser":
      return { ...state, users: [...state.users, action.user], sessionUserId: action.user.id };

    case "updateProfile": {
      const target = state.users.find((u) => u.id === action.userId);
      if (!target) return state;
      const next = { ...state, users: state.users.map((u) => (u.id === action.userId ? { ...u, ...action.patch } : u)) };
      return next;
    }

    case "addChannel": {
      const prevXp = state.users.find((u) => u.id === action.channel.ownerId)?.xp ?? 0;
      let next: State = { ...state, channels: [action.channel, ...state.channels] };
      next = bump(next, action.channel.ownerId, XP.channel, 5);
      next = withLevelNotif(next, action.channel.ownerId, prevXp);
      return next;
    }

    case "updateChannel":
      return {
        ...state,
        channels: state.channels.map((c) => (c.id === action.id ? { ...c, ...action.patch } : c)),
      };

    case "deleteChannel":
      return {
        ...state,
        channels: state.channels.filter((c) => c.id !== action.id),
        topics: state.topics.filter((t) => t.channelId !== action.id),
        comments: state.comments.filter(
          (c) => !state.topics.some((t) => t.id === c.topicId && t.channelId === action.id),
        ),
      };

    case "toggleJoin": {
      const channel = state.channels.find((c) => c.id === action.channelId);
      if (!channel) return state;
      const joined = channel.memberIds.includes(action.userId);
      const memberIds = joined
        ? channel.memberIds.filter((id) => id !== action.userId)
        : [...channel.memberIds, action.userId];
      let next: State = {
        ...state,
        channels: state.channels.map((c) => (c.id === channel.id ? { ...c, memberIds } : c)),
      };
      if (!joined) {
        const prevXp = state.users.find((u) => u.id === action.userId)?.xp ?? 0;
        next = bump(next, action.userId, 3, 1);
        next = withLevelNotif(next, action.userId, prevXp);
      }
      return next;
    }

    case "addTopic": {
      const prevXp = state.users.find((u) => u.id === action.topic.authorId)?.xp ?? 0;
      let next: State = { ...state, topics: [action.topic, ...state.topics] };
      next = bump(next, action.topic.authorId, XP.topic, 5);
      next = withLevelNotif(next, action.topic.authorId, prevXp);
      const channel = state.channels.find((c) => c.id === action.topic.channelId);
      if (channel) {
        const author = state.users.find((u) => u.id === action.topic.authorId);
        const extra: Notif[] = channel.memberIds
          .filter((id) => id !== action.topic.authorId)
          .map((id) => ({
            id: uid("n"),
            userId: id,
            kind: "topic" as NotifKind,
            text: `Новая тема в канале «${channel.name}»: «${action.topic.title}»`,
            topicId: action.topic.id,
            channelId: channel.id,
            actorId: author?.id ?? null,
            read: false,
            createdAt: Date.now(),
          }));
        next = { ...next, notifs: [...extra, ...next.notifs] };
      }
      return next;
    }

    case "updateTopic":
      return {
        ...state,
        topics: state.topics.map((t) =>
          t.id === action.id ? { ...t, ...action.patch, editedAt: Date.now() } : t,
        ),
      };

    case "deleteTopic":
      return {
        ...state,
        topics: state.topics.filter((t) => t.id !== action.id),
        comments: state.comments.filter((c) => c.topicId !== action.id),
        notifs: state.notifs.filter((n) => n.topicId !== action.id),
      };

    case "vote": {
      const topic = state.topics.find((t) => t.id === action.topicId);
      if (!topic || topic.authorId === action.userId) return state;
      const current = topic.votes[action.userId] ?? 0;
      const nextValue = current === action.value ? 0 : action.value;
      const votes = { ...topic.votes };
      if (nextValue === 0) delete votes[action.userId];
      else votes[action.userId] = nextValue as 1 | -1;

      let next: State = {
        ...state,
        topics: state.topics.map((t) => (t.id === topic.id ? { ...t, votes } : t)),
      };
      const delta = nextValue - current;
      if (delta !== 0) {
        next = bump(next, topic.authorId, delta > 0 ? XP.receivedLike : -1, delta > 0 ? 1 : -2);
      }
      if (nextValue === 1 && current !== 1) {
        const actor = state.users.find((u) => u.id === action.userId);
        next = {
          ...next,
          notifs: [
            {
              id: uid("n"),
              userId: topic.authorId,
              kind: "like",
              text: `${actor?.name ?? "Кто-то"} поддержал твою тему «${topic.title}»`,
              topicId: topic.id,
              channelId: topic.channelId,
              actorId: action.userId,
              read: false,
              createdAt: Date.now(),
            },
            ...next.notifs,
          ],
        };
      }
      return next;
    }

    case "addComment": {
      const topic = state.topics.find((t) => t.id === action.comment.topicId);
      const prevXp = state.users.find((u) => u.id === action.comment.authorId)?.xp ?? 0;
      let next: State = { ...state, comments: [...state.comments, action.comment] };
      const isReply = Boolean(action.comment.replyToId);
      next = bump(next, action.comment.authorId, isReply ? XP.reply : XP.comment, 2);
      next = withLevelNotif(next, action.comment.authorId, prevXp);

      if (topic) {
        const actor = state.users.find((u) => u.id === action.comment.authorId);
        const targets = new Set<ID>();
        if (topic.authorId !== action.comment.authorId) targets.add(topic.authorId);
        if (isReply) {
          const parent = state.comments.find((c) => c.id === action.comment.replyToId);
          if (parent && parent.authorId !== action.comment.authorId) targets.add(parent.authorId);
        }
        const extra: Notif[] = [...targets].map((targetId) => {
          const isReplyNotif =
            isReply &&
            state.comments.find((c) => c.id === action.comment.replyToId)?.authorId === targetId;
          return {
            id: uid("n"),
            userId: targetId,
            kind: (isReplyNotif ? "reply" : "comment") as NotifKind,
            text: isReplyNotif
              ? `${actor?.name ?? "Кто-то"} ответил на твой комментарий в теме «${topic.title}»`
              : `${actor?.name ?? "Кто-то"} прокомментировал твою тему «${topic.title}»`,
            topicId: topic.id,
            channelId: topic.channelId,
            actorId: action.comment.authorId,
            read: false,
            createdAt: Date.now(),
          };
        });
        next = { ...next, notifs: [...extra, ...next.notifs] };
      }
      return next;
    }

    case "deleteComment":
      return {
        ...state,
        comments: state.comments.filter((c) => c.id !== action.id && c.replyToId !== action.id),
      };

    case "readNotif":
      return {
        ...state,
        notifs: state.notifs.map((n) => (n.id === action.id ? { ...n, read: true } : n)),
      };

    case "readAllNotifs":
      return {
        ...state,
        notifs: state.notifs.map((n) => (n.userId === action.userId ? { ...n, read: true } : n)),
      };

    case "pushNotif":
      return { ...state, notifs: [action.notif, ...state.notifs] };

    case "pushSearch": {
      const term = action.term.trim();
      if (!term) return state;
      return {
        ...state,
        recentSearches: [term, ...state.recentSearches.filter((t) => t !== term)].slice(0, 6),
      };
    }

    case "sim": {
      if (!state.sessionUserId) return state;
      const me = state.users.find((u) => u.id === state.sessionUserId);
      if (!me) return state;
      const others = state.users.filter((u) => u.id !== me.id);
      const actor = others[action.step % others.length];
      const myTopics = state.topics.filter((t) => t.authorId === me.id);
      const pool = myTopics.length ? myTopics : state.topics;
      const topic = pool[action.step % pool.length];
      if (!actor || !topic) return { ...state, simStep: action.step + 1 };

      if (action.step % 2 === 0) {
        const votes = { ...topic.votes, [actor.id]: 1 as const };
        let next: State = {
          ...state,
          simStep: action.step + 1,
          topics: state.topics.map((t) => (t.id === topic.id ? { ...t, votes } : t)),
        };
        next = bump(next, me.id, XP.receivedLike, 1);
        next = {
          ...next,
          notifs: [
            {
              id: uid("n"),
              userId: me.id,
              kind: "like",
              text: `${actor.name} поддержал твою тему «${topic.title}»`,
              topicId: topic.id,
              channelId: topic.channelId,
              actorId: actor.id,
              read: false,
              createdAt: Date.now(),
            },
            ...next.notifs,
          ],
        };
        return next;
      }

      const body = [
        "Забираю в закладки, пригодится на неделе.",
        "Я в деле! Напишу в личку детали.",
        "Круто, а можно чуть подробнее про сроки?",
        "Поддерживаю, давай соберём остальных в канале.",
      ][action.step % 4];
      const comment: Comment = {
        id: uid("cm"),
        topicId: topic.id,
        authorId: actor.id,
        body,
        replyToId: null,
        createdAt: Date.now(),
      };
      return {
        ...state,
        simStep: action.step + 1,
        comments: [...state.comments, comment],
        notifs: [
          {
            id: uid("n"),
            userId: me.id,
            kind: "comment",
            text: `${actor.name} прокомментировал тему «${topic.title}»`,
            topicId: topic.id,
            channelId: topic.channelId,
            actorId: actor.id,
            read: false,
            createdAt: Date.now(),
          },
          ...state.notifs,
        ],
      };
    }

    default:
      return state;
  }
}

/* --------------------------------------------------------------------- ui */

export type SheetState =
  | { name: "signin" }
  | { name: "comments"; topicId: ID }
  | { name: "topicForm"; channelId?: ID; topicId?: ID }
  | { name: "channelForm"; channelId?: ID }
  | { name: "profileForm" }
  | { name: "confirm"; title: string; text: string; confirmLabel: string; onConfirm: () => void }
  | null;

export interface Toast {
  id: string;
  text: string;
  hint?: string;
  tone: "volt" | "flame" | "iris" | "aqua";
  icon?: string;
}

interface Ctx {
  state: State;
  ready: boolean;
  me: User | null;
  userById: Map<string, User>;
  channelById: Map<string, Channel>;
  sheet: SheetState;
  openSheet: (s: SheetState) => void;
  closeSheet: () => void;
  toasts: Toast[];
  toast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
  unreadCount: number;
  signIn: (nick: string, password: string) => { ok: boolean; error?: string };
  quickSignIn: (userId: string) => void;
  signUp: (data: {
    nick: string;
    name: string;
    password: string;
    icon: string;
    color: ColorKey;
    grade: string;
  }) => { ok: boolean; error?: string };
  continueAsGuest: () => void;
  signOut: () => void;
  updateProfile: (patch: Partial<User>) => void;
  createChannel: (input: {
    name: string;
    category: string;
    icon: string;
    color: ColorKey;
    description: string;
  }) => Channel | null;
  updateChannel: (id: ID, patch: Partial<Channel>) => void;
  deleteChannel: (id: ID) => void;
  toggleJoin: (channelId: ID) => void;
  createTopic: (input: {
    channelId: ID;
    title: string;
    body: string;
    kind: TopicKind;
    skill?: string;
  }) => Topic | null;
  updateTopic: (id: ID, patch: Partial<Topic>) => void;
  deleteTopic: (id: ID) => void;
  vote: (topicId: ID, value: 1 | -1) => void;
  addComment: (topicId: ID, body: string, replyToId: ID | null) => void;
  deleteComment: (id: ID) => void;
  readNotif: (id: ID) => void;
  readAllNotifs: () => void;
  pushSearch: (term: string) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<Ctx | null>(null);

function loadState(): State | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as State;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.users)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => buildSeed());
  const [ready, setReady] = useState(false);
  const [sheet, setSheet] = useState<SheetState>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const knownAwards = useRef<Set<string> | null>(null);

  /* hydrate from localStorage */
  useEffect(() => {
    const saved = loadState();
    if (saved) dispatch({ type: "hydrate", state: saved });
    setReady(true);
  }, []);

  /* persist */
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked — app keeps working in memory */
    }
  }, [state, ready]);

  /* first visit → show sign in */
  useEffect(() => {
    if (!ready) return;
    if (!state.sessionUserId) setSheet({ name: "signin" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const me = useMemo(
    () => state.users.find((u) => u.id === state.sessionUserId) ?? null,
    [state.users, state.sessionUserId],
  );

  const userById = useMemo(() => mapById(state.users), [state.users]);
  const channelById = useMemo(() => mapById(state.channels), [state.channels]);

  const unreadCount = useMemo(
    () => (me ? state.notifs.filter((n) => n.userId === me.id && !n.read).length : 0),
    [state.notifs, me],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (t: Omit<Toast, "id">) => {
      const id = uid("t");
      setToasts((prev) => [...prev.slice(-2), { ...t, id }]);
      window.setTimeout(() => dismissToast(id), 3000);
    },
    [dismissToast],
  );

  /* award watcher */
  useEffect(() => {
    if (!me) return;
    const ids = new Set(computeAwards(me, state).filter((a) => a.value >= a.target).map((a) => a.id));
    const prev = knownAwards.current;
    knownAwards.current = ids;
    if (!prev) return;
    for (const id of ids) {
      if (!prev.has(id)) {
        const award = computeAwards(me, state).find((a) => a.id === id);
        if (award) {
          toast({ text: `Награда «${award.title}»`, hint: award.desc, tone: "volt", icon: award.icon });
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.xp, me?.id, state.topics.length, state.comments.length, state.channels.length]);

  /* small "club is alive" simulation: other members react to your content */
  useEffect(() => {
    if (!ready || !state.sessionUserId || state.simStep >= 2) return;
    const step = state.simStep;
    const delay = step === 0 ? 24000 : 78000;
    const timer = window.setTimeout(() => dispatch({ type: "sim", step }), delay);
    return () => window.clearTimeout(timer);
  }, [ready, state.sessionUserId, state.simStep]);

  const openSheet = useCallback((s: SheetState) => setSheet(s), []);
  const closeSheet = useCallback(() => setSheet(null), []);

  const grantXp = useCallback(
    (amount: number, label: string, tone: Toast["tone"] = "volt") => {
      if (!me) return;
      const before = levelOf(me.xp);
      const after = levelOf(me.xp + amount);
      toast({ text: label, hint: `+${amount} XP к прогрессу`, tone, icon: "✦" });
      if (after > before) {
        window.setTimeout(
          () =>
            toast({
              text: `Уровень ${after}`,
              hint: `«${levelTitle(after)}» — открыт новый статус в клубе`,
              tone: "flame",
              icon: "▲",
            }),
          420,
        );
      }
    },
    [me, toast],
  );

  const api = useMemo<Ctx>(() => {
    return {
      state,
      ready,
      me,
      userById,
      channelById,
      sheet,
      openSheet,
      closeSheet,
      toasts,
      toast,
      dismissToast,
      unreadCount,

      signIn: (nick, password) => {
        const clean = nick.trim().toLowerCase().replace(/^@/, "");
        const user = state.users.find(
          (u) => u.nick.toLowerCase().replace(/^@/, "") === clean && !u.guest,
        );
        if (!user) return { ok: false, error: "Такого участника в клубе нет" };
        if (user.password && user.password !== password.trim())
          return { ok: false, error: "Неверный пароль клуба" };
        dispatch({ type: "setSession", userId: user.id });
        toast({ text: `С возвращением, ${user.name.split(" ")[0]}!`, tone: "aqua", icon: "◈" });
        return { ok: true };
      },

      quickSignIn: (userId) => {
        dispatch({ type: "setSession", userId });
        const user = state.users.find((u) => u.id === userId);
        if (user) toast({ text: `Вход как ${user.name.split(" ")[0]}`, tone: "aqua", icon: "◈" });
      },

      signUp: ({ nick, name, password, icon, color, grade }) => {
        const cleanNick = nick.trim().replace(/\s+/g, "");
        if (cleanNick.length < 3) return { ok: false, error: "Ник от 3 символов" };
        const normalized = cleanNick.toLowerCase().replace(/^@/, "");
        if (state.users.some((u) => u.nick.toLowerCase().replace(/^@/, "") === normalized))
          return { ok: false, error: "Такой ник уже занят" };
        if (!name.trim()) return { ok: false, error: "Укажи имя и фамилию" };
        if (password.trim().length < 4) return { ok: false, error: "Пароль от 4 символов" };
        const user: User = {
          id: uid("u"),
          nick: cleanNick.startsWith("@") ? cleanNick : `@${cleanNick}`,
          name: name.trim(),
          icon,
          color,
          bio: "Новый участник клуба. Рассказал о себе пока немного.",
          role: "Ученик",
          grade: grade.trim() || "—",
          xp: 0,
          reputation: 0,
          streak: 1,
          password: password.trim(),
          createdAt: Date.now(),
        };
        dispatch({ type: "addUser", user });
        dispatch({
          type: "pushNotif",
          notif: {
            id: uid("n"),
            userId: user.id,
            kind: "system",
            text: "Добро пожаловать в ТОТКЛУБ! Опубликуй первую тему и получи +15 XP.",
            read: false,
            createdAt: Date.now(),
          },
        });
        toast({ text: "Аккаунт создан", hint: "Профиль сохранён на этом устройстве", tone: "volt", icon: "✦" });
        return { ok: true };
      },

      continueAsGuest: () => {
        const guest: User = {
          id: uid("u"),
          nick: `@guest_${Math.floor(100 + Math.random() * 899)}`,
          name: "Гость клуба",
          icon: "🐣",
          color: "amber",
          bio: "Смотрю ленту и присматриваюсь. Профиль можно заполнить позже.",
          role: "Гость",
          grade: "—",
          xp: 0,
          reputation: 0,
          streak: 1,
          password: null,
          createdAt: Date.now(),
          guest: true,
        };
        dispatch({ type: "addUser", user: guest });
      },

      signOut: () => {
        dispatch({ type: "setSession", userId: null });
        setSheet({ name: "signin" });
        toast({ text: "Вы вышли из клуба", tone: "iris", icon: "⏻" });
      },

      updateProfile: (patch) => {
        if (!me) return;
        dispatch({ type: "updateProfile", userId: me.id, patch });
        toast({ text: "Профиль обновлён", tone: "aqua", icon: "◈" });
      },

      createChannel: (input) => {
        if (!me) return null;
        const channel: Channel = {
          id: uid("c"),
          name: input.name.trim(),
          category: input.category,
          icon: input.icon,
          color: input.color,
          description: input.description.trim(),
          ownerId: me.id,
          memberIds: [me.id],
          createdAt: Date.now(),
        };
        dispatch({ type: "addChannel", channel });
        dispatch({
          type: "pushNotif",
          notif: {
            id: uid("n"),
            userId: me.id,
            kind: "channel",
            text: `Ты создал канал «${channel.name}». Приглашай участников!`,
            channelId: channel.id,
            read: false,
            createdAt: Date.now(),
          },
        });
        grantXp(XP.channel, "Канал создан", "volt");
        return channel;
      },

      updateChannel: (id, patch) => {
        dispatch({ type: "updateChannel", id, patch });
        toast({ text: "Канал обновлён", tone: "aqua", icon: "◈" });
      },

      deleteChannel: (id) => {
        dispatch({ type: "deleteChannel", id });
        toast({ text: "Канал удалён", tone: "flame", icon: "✕" });
      },

      toggleJoin: (channelId) => {
        if (!me) return;
        const channel = state.channels.find((c) => c.id === channelId);
        const joined = channel?.memberIds.includes(me.id) ?? false;
        dispatch({ type: "toggleJoin", channelId, userId: me.id });
        if (!joined) toast({ text: `Ты в канале «${channel?.name ?? ""}»`, hint: "+3 XP", tone: "volt", icon: "◎" });
      },

      createTopic: (input) => {
        if (!me) return null;
        const topic: Topic = {
          id: uid("t"),
          channelId: input.channelId,
          authorId: me.id,
          title: input.title.trim(),
          body: input.body.trim(),
          kind: input.kind,
          skill: input.skill?.trim() || undefined,
          baseScore: 0,
          votes: {},
          createdAt: Date.now(),
          editedAt: null,
        };
        dispatch({ type: "addTopic", topic });
        grantXp(XP.topic, "Тема опубликована", "volt");
        return topic;
      },

      updateTopic: (id, patch) => {
        dispatch({ type: "updateTopic", id, patch });
        toast({ text: "Тема обновлена", tone: "aqua", icon: "◈" });
      },

      deleteTopic: (id) => {
        dispatch({ type: "deleteTopic", id });
        toast({ text: "Тема удалена", tone: "flame", icon: "✕" });
      },

      vote: (topicId, value) => {
        if (!me) return;
        dispatch({ type: "vote", topicId, userId: me.id, value });
      },

      addComment: (topicId, body, replyToId) => {
        if (!me) return;
        const text = body.trim().slice(0, 500);
        if (!text) return;
        const comment: Comment = {
          id: uid("cm"),
          topicId,
          authorId: me.id,
          body: text,
          replyToId: replyToId ?? null,
          createdAt: Date.now(),
        };
        dispatch({ type: "addComment", comment });
        grantXp(replyToId ? XP.reply : XP.comment, replyToId ? "Ответ отправлен" : "Комментарий добавлен");
      },

      deleteComment: (id) => {
        dispatch({ type: "deleteComment", id });
        toast({ text: "Комментарий удалён", tone: "flame", icon: "✕" });
      },

      readNotif: (id) => dispatch({ type: "readNotif", id }),
      readAllNotifs: () => {
        if (!me) return;
        dispatch({ type: "readAllNotifs", userId: me.id });
        toast({ text: "Все уведомления прочитаны", tone: "iris", icon: "✓" });
      },
      pushSearch: (term) => dispatch({ type: "pushSearch", term }),
      resetDemo: () => {
        window.localStorage.removeItem(STORAGE_KEY);
        dispatch({ type: "hydrate", state: buildSeed() });
        setSheet({ name: "signin" });
        toast({ text: "Демо-данные восстановлены", tone: "iris", icon: "↺" });
      },
    };
  }, [
    state,
    ready,
    me,
    userById,
    channelById,
    sheet,
    openSheet,
    closeSheet,
    toasts,
    toast,
    dismissToast,
    unreadCount,
    grantXp,
  ]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export function useTopicStats(topicId: ID) {
  const { state } = useStore();
  const topic = state.topics.find((t) => t.id === topicId) ?? null;
  const comments = useMemo(
    () => state.comments.filter((c) => c.topicId === topicId).sort((a, b) => a.createdAt - b.createdAt),
    [state.comments, topicId],
  );
  return { topic, comments, score: topic ? topicScore(topic) : 0 };
}
