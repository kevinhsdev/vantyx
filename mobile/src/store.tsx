import { createContext, useContext, useState, type ReactNode } from 'react';

import { GROUPS, LESSONS, MESSAGES, POSTS, ROOMS, THREADS, levelOf, type Level, type Message, type Mode, type Post, type Room, type Thread } from './data';
import { prefs } from './ui';

export type Settings = {
  notifRooms: boolean;
  notifMessages: boolean;
  notifCups: boolean;
  weekly: boolean;
  haptics: boolean;
  reduceMotion: boolean;
  showOnline: boolean;
  publicProfile: boolean;
  dmFrom: 'Todos' | 'Seguidores' | 'Ninguém';
};

// ponytail: estado em memória, some ao fechar o app. Trocar por banco quando houver contas reais.
type State = {
  onboarded: boolean;
  nick: string;
  level: Level;
  avatar: number;
  avatarSet: boolean;
  cover: number;
  bio: string;
  followers: number;
  views: number;
  platform: string;
  region: string;
  mode: Mode;
  xp: number;
  streak: number;
  done: string[];
  joined: string[];
  rooms: Room[];
  posts: Post[];
  liked: string[];
  groups: string[];
  messages: Record<string, Message[]>;
  threads: Thread[];
  settings: Settings;
  claimed: string[];
  tournaments: string[];
  friends: string[];
  plan: 'Free' | 'Pro' | 'Elite' | 'Org';
  pendingLevelUp: number | null;
};

const initial: State = {
  onboarded: false,
  nick: 'Kayo_FN',
  level: 'Intermediário',
  avatar: 0,
  avatarSet: false,
  cover: -1,
  bio: '',
  followers: 128,
  views: 14,
  platform: 'PC',
  region: 'São Paulo',
  mode: 'Build',
  xp: 6800, // nível 14, 300 de 500: a primeira aula concluída sobe de nível na demonstração
  streak: 6,
  done: ['i1', 'i2', 'i3', 'm1'],
  joined: [],
  rooms: ROOMS,
  posts: POSTS,
  liked: [],
  groups: [GROUPS[0].id],
  messages: MESSAGES,
  threads: THREADS,
  claimed: [],
  settings: { notifRooms: true, notifMessages: true, notifCups: true, weekly: false, haptics: true, reduceMotion: false, showOnline: true, publicProfile: true, dmFrom: 'Todos' },
  tournaments: [],
  friends: ['p1', 'p5'],
  plan: 'Free',
  pendingLevelUp: null,
};

type Ctx = State & {
  set: (patch: Partial<State>) => void;
  completeLesson: (id: string) => { leveled: boolean };
  toggleRoom: (id: string) => void;
  createRoom: (room: Omit<Room, 'id' | 'filled' | 'state' | 'code' | 'host' | 'mine'>) => string;
  toggleLike: (id: string) => void;
  addPost: (text: string, extra?: Pick<Post, 'attach' | 'image'>) => void;
  toggleGroup: (id: string) => void;
  sendMessage: (thread: string, msg: Pick<Message, 'text'> & Partial<Message>) => void;
  react: (thread: string, msg: string, emoji: string) => void;
  readThread: (thread: string) => void;
  claimMission: (id: string, xp: number) => { leveled: boolean };
  setting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  toggleTournament: (id: string) => void;
  toggleFriend: (id: string) => void;
};

const Store = createContext<Ctx | null>(null);

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const set = (patch: Partial<State>) => setS((p) => ({ ...p, ...patch }));

  const value: Ctx = {
    ...s,
    set,
    completeLesson(id) {
      if (s.done.includes(id)) return { leveled: false };
      const lesson = LESSONS.find((l) => l.id === id)!;
      const xp = s.xp + lesson.xp;
      const leveled = levelOf(xp) > levelOf(s.xp);
      setS((p) => ({ ...p, xp, done: [...p.done, id], pendingLevelUp: leveled ? levelOf(xp) : null }));
      return { leveled };
    },
    toggleRoom(id) {
      setS((p) => {
        const on = !p.joined.includes(id);
        return {
          ...p,
          joined: toggle(p.joined, id),
          rooms: p.rooms.map((r) => (r.id === id ? { ...r, filled: r.filled + (on ? 1 : -1) } : r)),
        };
      });
    },
    createRoom(room) {
      const id = `new-${Date.now()}`;
      const code = `VX-${Math.floor(1000 + Math.random() * 9000)}`;
      setS((p) => ({
        ...p,
        rooms: [{ ...room, id, filled: 1, state: 'aberta', code, host: p.nick, mine: true }, ...p.rooms],
        joined: [...p.joined, id],
      }));
      return id;
    },
    toggleLike(id) {
      setS((p) => ({ ...p, liked: toggle(p.liked, id) }));
    },
    addPost(text, extra) {
      setS((p) => ({
        ...p,
        posts: [{ id: `post-${Date.now()}`, author: p.nick, avatar: p.avatar, time: 'agora', text, likes: 0, comments: 0, ...extra }, ...p.posts],
      }));
    },
    toggleGroup(id) {
      setS((p) => ({ ...p, groups: toggle(p.groups, id) }));
    },
    sendMessage(thread, msg) {
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setS((p) => {
        const list = p.messages[thread] ?? [];
        const m: Message = { id: `msg-${Date.now()}-${Math.random()}`, author: p.nick, avatar: p.avatar, time, ...msg };
        // Chegou resposta: o que eu mandei antes foi lido.
        const prev = m.me ? list : list.map((x) => (x.me ? { ...x, read: true } : x));
        // A conversa sobe para o topo (fixadas continuam acima na lista).
        const t = p.threads.find((x) => x.id === thread) ?? { id: thread, kind: thread.startsWith('dm-') ? ('dm' as const) : ('group' as const), ref: thread.replace('dm-', ''), unread: 0 };
        return { ...p, messages: { ...p.messages, [thread]: [...prev, m] }, threads: [t, ...p.threads.filter((x) => x.id !== thread)] };
      });
    },
    react(thread, msg, emoji) {
      setS((p) => ({
        ...p,
        messages: {
          ...p.messages,
          [thread]: p.messages[thread].map((m) => {
            if (m.id !== msg) return m;
            // Minha reação é a última da lista: tocar no mesmo emoji tira, outro emoji troca.
            const mine = m.reactedByMe;
            const rest = (m.reactions ?? []).slice(0, mine ? -1 : undefined);
            return mine === emoji ? { ...m, reactions: rest, reactedByMe: undefined } : { ...m, reactions: [...rest, emoji], reactedByMe: emoji };
          }),
        },
      }));
    },
    claimMission(id, xp) {
      if (s.claimed.includes(id)) return { leveled: false };
      const next = s.xp + xp;
      const leveled = levelOf(next) > levelOf(s.xp);
      setS((p) => ({ ...p, xp: p.xp + xp, claimed: [...p.claimed, id], pendingLevelUp: leveled ? levelOf(next) : p.pendingLevelUp }));
      return { leveled };
    },
    readThread(thread) {
      setS((p) => ({ ...p, threads: p.threads.map((t) => (t.id === thread ? { ...t, unread: 0 } : t)) }));
    },
    setting(key, value) {
      if (key === 'haptics') prefs.haptics = value as boolean;
      setS((p) => ({ ...p, settings: { ...p.settings, [key]: value } }));
    },
    toggleTournament(id) {
      setS((p) => ({ ...p, tournaments: toggle(p.tournaments, id) }));
    },
    toggleFriend(id) {
      setS((p) => ({ ...p, friends: toggle(p.friends, id) }));
    },
  };

  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export function useStore() {
  const ctx = useContext(Store);
  if (!ctx) throw new Error('useStore fora do StoreProvider');
  return ctx;
}
