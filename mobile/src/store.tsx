import { createContext, useContext, useState, type ReactNode } from 'react';

import { GROUPS, LESSONS, MESSAGES, POSTS, ROOMS, levelOf, type Level, type Message, type Mode, type Post, type Room } from './data';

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
  messages: Message[];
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
  sendMessage: (text: string) => void;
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
    sendMessage(text) {
      const now = new Date();
      const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
      setS((p) => ({ ...p, messages: [...p.messages, { id: `msg-${Date.now()}`, author: p.nick, avatar: p.avatar, text, time, me: true }] }));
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
