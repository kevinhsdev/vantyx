import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';

import { Avatar } from '@/broadcast';
import { LESSONS, MODE_TAG, PLAYERS, TOURNAMENTS, XP_PER_LEVEL, levelOf, rewardAt, type Reward } from '@/data';
import { useStore } from '@/store';
import { AREA, C, F, MODE_HUE, N, PAD, R, S, tint } from '@/theme';
import { Bar, Demo, Icon, LiveTag, Press, Screen, Section, T, ease, haptic, type IconName } from '@/ui';

const REWARD_ICON: Record<Reward['kind'], IconName> = { frame: 'medal', coins: 'bolt', avatar: 'profile', cover: 'image', title: 'flag' };
const HERO_H = 248;
const RAD = R.md + 8; // cantos dos cartões grandes da Home

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

// Próximo horário "HH:MM" de hoje (ou amanhã, se já passou).
function nextAt(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  if (d.getTime() < Date.now()) d.setDate(d.getDate() + 1);
  return d.getTime();
}

function useCountdown(target: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!target) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [target]);
  const s = Math.max(0, Math.floor((target - now) / 1000));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

// Avatar com o anel de XP em volta: o progresso do nível sempre à vista.
function XpRing({ avatar, value, level }: { avatar: number; value: number; level: number }) {
  const size = 58;
  const r = (size - 4) / 2;
  const len = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={N[4]} strokeWidth={3} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={C.score}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${len * value} ${len}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Avatar id={avatar} size={46} />
      <View style={styles.ringLevel}>
        <T v="cap" tone="on" style={{ fontWeight: '800', fontSize: 10, lineHeight: 12 }}>
          {level}
        </T>
      </View>
    </View>
  );
}

// Arte do destaque: degradê da cor do modo e as faixas diagonais da transmissão.
function HeroArt({ hue, w, id }: { hue: string; w: number; id: string }) {
  const h = HERO_H;
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={`hero-${id}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={hue} stopOpacity={0.5} />
          <Stop offset="0.65" stopColor={C.surface} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Rect width={w} height={h} fill={`url(#hero-${id})`} />
      {[0, 1, 2, 3].map((i) => (
        <Polygon key={i} points={`${w * 0.5 + i * 38},0 ${w * 0.5 + i * 38 + 18},0 ${w * 0.22 + i * 38 + 18},${h} ${w * 0.22 + i * 38},${h}`} fill={hue} opacity={0.08} />
      ))}
    </Svg>
  );
}

type Feature = { key: string; hue: string; mark: string; kicker: string; title: string; meta: string; cta: string; icon: IconName; at?: number; live?: boolean; go: () => void };

function FeatureCard({ f, w }: { f: Feature; w: number }) {
  const left = useCountdown(f.at ?? 0);
  return (
    <Press onPress={f.go} accessibilityRole="button" accessibilityLabel={`${f.kicker}: ${f.title}`} scaleTo={0.98} style={[styles.hero, { width: w }]}>
      <HeroArt hue={f.hue} w={w} id={f.key} />
      <T style={[styles.heroMark, { color: tint(f.hue, 0.22) }]}>{f.mark}</T>
      <View style={{ flexDirection: 'row' }}>
        {f.live ? (
          <LiveTag label="Ao vivo" />
        ) : f.at ? (
          <View style={styles.timer}>
            <Icon name="bolt" size={12} color={C.score} />
            <T v="cap" style={{ color: C.text, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
              começa em {left}
            </T>
          </View>
        ) : null}
      </View>
      <View style={{ flex: 1 }} />
      <T v="foot" style={{ color: f.hue, fontWeight: '700' }} numberOfLines={1}>
        {f.kicker}
      </T>
      <T v="d2" style={{ marginTop: S.xs }} numberOfLines={2}>
        {f.title}
      </T>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: S.md, gap: S.md }}>
        <T v="foot" tone={2} numberOfLines={1} style={{ flex: 1 }}>
          {f.meta}
        </T>
        <View style={[styles.cta, { backgroundColor: f.key === 'aula' ? C.score : C.text }]}>
          <Icon name={f.icon} size={14} color={C.onScore} />
          <T v="foot" tone="on" style={{ fontWeight: '700' }}>
            {f.cta}
          </T>
        </View>
      </View>
    </Press>
  );
}

export default function Home() {
  const s = useStore();
  const { width } = useWindowDimensions();
  const level = levelOf(s.xp);
  const into = s.xp % XP_PER_LEVEL;
  const trail = LESSONS.filter((l) => l.trail === s.level);
  const next = trail.find((l) => !s.done.includes(l.id)) ?? LESSONS.find((l) => !s.done.includes(l.id));
  const live = s.rooms.find((r) => r.state === 'ao vivo');
  const tonight = s.rooms.find((r) => r.state === 'aberta' && r.when.startsWith('Hoje'));
  const today = s.rooms.filter((r) => r.state !== 'concluída').slice(0, 6);
  const cup = TOURNAMENTS[0];
  const cardW = Math.min(width - PAD * 2, 440);
  const [page, setPage] = useState(0);
  const unread = s.threads.reduce((n, t) => n + (t.muted ? 0 : t.unread), 0);

  // Passe de nível: o atual já ganho, o próximo em destaque e os seguintes bloqueados.
  const tiers = [0, 1, 2, 3, 4, 5].map((i) => ({ lv: level + i, r: rewardAt(level + i), state: i === 0 ? 'got' : i === 1 ? 'next' : 'locked' }));

  // Missões do dia: XP extra por coisas que já existem no app. Resgatar soma de verdade.
  const missions = [
    { id: 'mi-aula', label: 'Concluir 1 aula', xp: 120, icon: 'learn' as IconName, color: AREA.learn, done: s.done.length > 4, go: () => next && router.push(`/aula/${next.id}`) },
    { id: 'mi-sala', label: 'Entrar em uma sala', xp: 80, icon: 'versus' as IconName, color: AREA.compete, done: s.joined.length > 0, go: () => router.push('/competitivo') },
    { id: 'mi-curtir', label: 'Curtir 3 posts', xp: 40, icon: 'heart' as IconName, color: AREA.community, done: s.liked.length >= 3, progress: Math.min(3, s.liked.length), go: () => router.push('/comunidade') },
  ];
  const claim = (id: string, xp: number) => {
    haptic.success();
    if (s.claimMission(id, xp).leveled) router.push('/nivel');
  };

  // Liga da semana: XP desta semana. Os 3 primeiros sobem de liga.
  const myWeek = 380 + (s.xp - 6800);
  const all = [...PLAYERS.slice(0, 6).map((p) => ({ id: p.id, nick: p.nick, avatar: p.avatar, pts: Math.round(p.points / 9.5) })), { id: 'me', nick: s.nick, avatar: s.avatar, pts: myWeek }].sort(
    (a, b) => b.pts - a.pts,
  );
  const myPos = all.findIndex((p) => p.id === 'me') + 1;
  const league = all.slice(0, 5).some((p) => p.id === 'me') ? all.slice(0, 5) : [...all.slice(0, 4), all[myPos - 1]];

  // Amigos jogando agora: quem está online e numa sala aberta.
  const playing = PLAYERS.filter((p) => p.online)
    .map((p) => ({ p, room: s.rooms.find((r) => r.host === p.nick && r.state !== 'concluída') }))
    .filter((x) => x.room)
    .slice(0, 3);

  const features: Feature[] = [
    ...(live
      ? [{ key: 'live', hue: MODE_HUE[live.mode] ?? AREA.compete, mark: MODE_TAG[live.mode], kicker: `${live.mode} · host ${live.host}`, title: live.title, meta: `${live.filled}/${live.cap} jogadores`, cta: 'Assistir', icon: 'play' as IconName, live: true, go: () => router.push(`/sala/${live.id}`) }]
      : []),
    ...(tonight
      ? [{ key: 'sala', hue: MODE_HUE[tonight.mode] ?? AREA.compete, mark: MODE_TAG[tonight.mode], kicker: `${tonight.mode} · ${tonight.when}`, title: tonight.title, meta: `${tonight.cap - tonight.filled} vagas · host ${tonight.host}`, cta: s.joined.includes(tonight.id) ? 'Inscrito' : 'Entrar', icon: 'plus' as IconName, at: nextAt(tonight.when.split('· ')[1] ?? '21:30'), go: () => router.push(`/sala/${tonight.id}`) }]
      : []),
    ...(next
      ? [{ key: 'aula', hue: AREA.learn, mark: '', kicker: `Continuar · ${next.trail}`, title: next.title, meta: `${next.min} min · +${next.xp} XP`, cta: 'Começar', icon: 'play' as IconName, go: () => router.push(`/aula/${next.id}`) }]
      : []),
    { key: 'cup', hue: MODE_HUE[cup.mode] ?? C.score, mark: MODE_TAG[cup.mode], kicker: `Campeonato · ${cup.date}`, title: cup.name, meta: cup.prize, cta: s.tournaments.includes(cup.id) ? 'Ver chave' : 'Inscrever', icon: 'medal' as IconName, go: () => router.push(`/campeonato/${cup.id}`) },
  ];

  return (
    <Screen>
      {/* Cabeçalho: você, seu nível e o que está esperando por você */}
      <View style={styles.head}>
        <Press onPress={() => router.push('/perfil')} accessibilityRole="button" accessibilityLabel={`Abrir perfil, nível ${level}`} highlight={false} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md, flex: 1 }}>
          <XpRing avatar={s.avatar} value={into / XP_PER_LEVEL} level={level} />
          <View style={{ flex: 1 }}>
            <T v="foot" tone={2}>
              {greeting()}
            </T>
            <T v="d3" numberOfLines={1}>
              {s.nick}
            </T>
          </View>
        </Press>
        <View style={styles.streak} accessibilityLabel={`${s.streak} dias seguidos`}>
          <Icon name="flame" size={16} color={AREA.compete} />
          <T v="title" style={{ color: AREA.compete }}>
            {s.streak}
          </T>
        </View>
        <Press onPress={() => router.push('/conversas')} accessibilityRole="button" accessibilityLabel={unread ? `Conversas, ${unread} não lidas` : 'Conversas'} style={styles.round}>
          <Icon name="chat" size={20} />
          {!!unread && (
            <View style={styles.badge}>
              <T v="cap" style={{ color: C.onScore, fontWeight: '700', fontSize: 11 }}>
                {unread}
              </T>
            </View>
          )}
        </Press>
      </View>

      {/* Destaque: o que está acontecendo agora, grande e com contagem regressiva */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardW + S.md}
        decelerationRate="fast"
        onScroll={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / (cardW + S.md)))}
        scrollEventThrottle={32}
        contentContainerStyle={{ paddingHorizontal: PAD, gap: S.md }}>
        {features.map((f) => (
          <FeatureCard key={f.key} f={f} w={cardW} />
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {features.map((f, i) => (
          <Animated.View key={f.key} layout={LinearTransition.duration(220).easing(ease)} style={[styles.dot, i === page && { width: 18, backgroundColor: C.text }]} />
        ))}
      </View>

      {/* Jogar agora: a ação principal do app, sempre a um toque */}
      <View style={styles.quick}>
        <Press onPress={() => router.push('/competitivo')} accessibilityRole="button" feedback="press" style={[styles.quickMain, { flex: 1 }]}>
          <View style={styles.quickIcon}>
            <Icon name="versus" size={20} color={C.score} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="title" tone="on">
              Achar partida
            </T>
            <T v="cap" style={{ color: 'rgba(18,20,25,0.7)' }}>
              {s.rooms.filter((r) => r.state === 'aberta').length} salas abertas agora
            </T>
          </View>
          <Icon name="chevron" size={14} color={C.onScore} />
        </Press>
        <Press onPress={() => router.push('/criar-sala')} accessibilityRole="button" accessibilityLabel="Criar sala" style={styles.quickSide}>
          <Icon name="plus" size={22} />
          <T v="cap" style={{ fontWeight: '600', marginTop: 2 }}>
            Criar
          </T>
        </Press>
      </View>

      {/* Passe de nível: cada nível tem um prêmio visível, como num passe de temporada */}
      <Section title="Passe da temporada" icon="gift" color={C.score} action={`faltam ${XP_PER_LEVEL - into} XP`}>
        <View style={{ marginHorizontal: PAD }}>
          <Bar value={into / XP_PER_LEVEL} height={8} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PAD, gap: S.sm, paddingTop: S.md }}>
          {tiers.map(({ lv, r, state }) => {
            const isNext = state === 'next';
            const got = state === 'got';
            return (
              <View key={lv} style={[styles.tier, isNext && { borderColor: C.score, backgroundColor: tint(C.score, 0.08) }]} accessibilityLabel={`Nível ${lv}: ${r.name}${got ? ', ganho' : isNext ? ', próximo' : ', bloqueado'}`}>
                <T v="cap" tone={isNext ? 1 : 3} style={{ fontWeight: '700' }}>
                  NV {lv}
                </T>
                <View style={[styles.tierIcon, { backgroundColor: isNext ? C.score : got ? tint(AREA.community, 0.16) : C.raised }]}>
                  <Icon name={got ? 'check' : state === 'locked' ? 'lock' : REWARD_ICON[r.kind]} size={18} color={isNext ? C.onScore : got ? AREA.community : C.text3} />
                </View>
                <T v="cap" tone={state === 'locked' ? 3 : 1} numberOfLines={2} style={{ textAlign: 'center', fontWeight: '600' }}>
                  {r.name}
                </T>
              </View>
            );
          })}
        </ScrollView>
      </Section>

      {/* Missões do dia: o jeito rápido de subir */}
      <Section title="Missões de hoje" icon="flag" color={AREA.learn} action={`${missions.filter((m) => s.claimed.includes(m.id)).length}/${missions.length} resgatadas`}>
        <View style={styles.card}>
          {missions.map((m, i) => {
            const claimed = s.claimed.includes(m.id);
            return (
              <Animated.View key={m.id} layout={LinearTransition.duration(240).easing(ease)} style={[styles.row, i > 0 && styles.line]}>
                <View style={[styles.rowIcon, { backgroundColor: tint(m.color, 0.16) }]}>
                  <Icon name={claimed ? 'check' : m.icon} size={16} color={m.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="callout" tone={claimed ? 3 : 1} style={claimed && { textDecorationLine: 'line-through' }}>
                    {m.label}
                  </T>
                  <T v="cap" tone={3}>
                    {m.progress !== undefined && !m.done ? `${m.progress}/3 · ` : ''}+{m.xp} XP
                  </T>
                </View>
                {claimed ? (
                  <Animated.View entering={FadeIn.duration(220)}>
                    <T v="cap" tone={3} style={{ fontWeight: '600' }}>
                      Resgatado
                    </T>
                  </Animated.View>
                ) : m.done ? (
                  <Press onPress={() => claim(m.id, m.xp)} feedback="none" accessibilityRole="button" accessibilityLabel={`Resgatar ${m.xp} XP`} style={styles.claim}>
                    <T v="foot" tone="on" style={{ fontWeight: '700' }}>
                      Resgatar
                    </T>
                  </Press>
                ) : (
                  <Press onPress={m.go} accessibilityRole="button" accessibilityLabel={m.label} style={styles.go}>
                    <T v="foot" style={{ fontWeight: '600' }}>
                      Ir
                    </T>
                  </Press>
                )}
              </Animated.View>
            );
          })}
        </View>
      </Section>

      {/* Liga da semana: competição leve, os 3 primeiros sobem */}
      <Section title="Liga Ouro" icon="medal" color={C.score} action="Rankings" onAction={() => router.push('/rankings')}>
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: S.md }}>
            <T v="foot" tone={2}>
              Você está em <T v="foot" style={{ fontWeight: '700', color: C.text }}>#{myPos}</T>
            </T>
            <T v="cap" tone={3}>
              Termina domingo · top 3 sobe
            </T>
          </View>
          {league.map((p) => {
            const me = p.id === 'me';
            const pos = all.indexOf(p) + 1;
            return (
              <View key={p.id} style={[styles.leagueRow, me && styles.leagueMe]}>
                <T v="foot" style={{ width: 20, fontWeight: '700', color: pos <= 3 ? AREA.community : C.text3, fontVariant: ['tabular-nums'] }}>
                  {pos}
                </T>
                <Avatar id={p.avatar} size={30} />
                <T v="callout" numberOfLines={1} style={{ flex: 1, fontWeight: me ? '700' : '400' }}>
                  {me ? `${p.nick} · você` : p.nick}
                </T>
                <T v="foot" tone={2} style={{ fontVariant: ['tabular-nums'] }}>
                  {p.pts} XP
                </T>
              </View>
            );
          })}
          <View style={{ height: S.sm }} />
        </View>
      </Section>

      {/* Amigos jogando agora */}
      {!!playing.length && (
        <Section title="Jogando agora" icon="community" color={AREA.community} action="Jogadores" onAction={() => router.push('/competitivo?aba=Jogadores')}>
          <View style={styles.card}>
            {playing.map(({ p, room }, i) => (
              <View key={p.id} style={[styles.row, i > 0 && styles.line]}>
                <Press onPress={() => router.push(`/jogador/${p.id}`)} accessibilityRole="button" accessibilityLabel={p.nick} highlight={false}>
                  <Avatar id={p.avatar} size={40} />
                  <View style={styles.onDot} />
                </Press>
                <View style={{ flex: 1 }}>
                  <T v="callout" style={{ fontWeight: '600' }}>
                    {p.nick}
                  </T>
                  <T v="cap" tone={3} numberOfLines={1}>
                    em {room!.title} · {room!.filled}/{room!.cap}
                  </T>
                </View>
                <Press onPress={() => router.push(`/sala/${room!.id}`)} accessibilityRole="button" accessibilityLabel={`Entrar na sala de ${p.nick}`} style={styles.go}>
                  <T v="foot" style={{ fontWeight: '600' }}>
                    {room!.state === 'ao vivo' ? 'Assistir' : 'Entrar'}
                  </T>
                </Press>
              </View>
            ))}
          </View>
        </Section>
      )}

      {/* Salas de hoje */}
      <Section title="Salas hoje" icon="compete" color={AREA.compete} action="Ver todas" onAction={() => router.push('/competitivo')}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PAD, gap: S.md }}>
          {today.map((r) => {
            const hue = MODE_HUE[r.mode] ?? C.text;
            const joined = s.joined.includes(r.id);
            return (
              <Press key={r.id} onPress={() => router.push(`/sala/${r.id}`)} accessibilityRole="button" accessibilityLabel={`${r.title}, ${r.when}, ${r.filled} de ${r.cap}`} style={styles.roomCard}>
                <View style={[styles.roomTop, { backgroundColor: tint(hue, 0.16) }]}>
                  <T style={{ fontFamily: F.display, fontSize: 40, lineHeight: 44, color: hue }}>{MODE_TAG[r.mode]}</T>
                  {r.state === 'ao vivo' && (
                    <View style={{ position: 'absolute', top: S.sm, right: S.sm }}>
                      <LiveTag label="Agora" />
                    </View>
                  )}
                </View>
                <View style={{ padding: S.md, gap: 4 }}>
                  <T v="title" numberOfLines={1} style={{ fontSize: 15 }}>
                    {r.title}
                  </T>
                  <T v="cap" tone={2} numberOfLines={1}>
                    {r.when}
                  </T>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, marginTop: 4 }}>
                    <View style={{ flex: 1 }}>
                      <Bar value={r.filled / r.cap} height={3} color={joined ? C.score : hue} />
                    </View>
                    <T v="cap" tone={3} style={{ fontVariant: ['tabular-nums'] }}>
                      {r.filled}/{r.cap}
                    </T>
                  </View>
                </View>
              </Press>
            );
          })}
        </ScrollView>
      </Section>

      {/* Assinatura: só aparece para quem está no grátis */}
      {s.plan === 'Free' && (
        <Press onPress={() => router.push('/planos')} accessibilityRole="button" accessibilityLabel="Conhecer a assinatura Org" scaleTo={0.98} style={styles.sub}>
          <T style={styles.subMark}>ORG</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
            <View style={styles.crown}>
              <Icon name="crown" size={18} color={C.onScore} />
            </View>
            <T v="foot" style={{ color: C.score, fontWeight: '700' }}>
              VANTYX Org
            </T>
          </View>
          <T v="d3" style={{ marginTop: S.md, maxWidth: 260 }}>
            Organize treinos e campeonatos de verdade
          </T>
          <View style={{ gap: 6, marginTop: S.md }}>
            {['Até 20 salas com 100 jogadores', 'Chaves e check-in automático', 'Comunidades privadas'].map((b) => (
              <View key={b} style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
                <Icon name="check" size={14} color={C.score} />
                <T v="foot" tone={2}>
                  {b}
                </T>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: S.lg }}>
            <T v="foot" tone={2}>
              <T v="title">R$ 19,90</T>/mês
            </T>
            <View style={[styles.cta, { backgroundColor: C.score }]}>
              <T v="foot" tone="on" style={{ fontWeight: '700' }}>
                Ver planos
              </T>
              <Icon name="chevron" size={12} color={C.onScore} />
            </View>
          </View>
        </Press>
      )}

      {/* Prévia da comunidade */}
      <Section title="Na comunidade" icon="chat" color={AREA.community} action="Abrir" onAction={() => router.push('/comunidade')}>
        <View style={{ marginHorizontal: PAD, gap: S.sm }}>
          {s.posts.slice(0, 2).map((p) => (
            <Press key={p.id} onPress={() => router.push('/comunidade')} accessibilityRole="button" accessibilityLabel={`Post de ${p.author}`} style={styles.postCard}>
              <Avatar id={p.avatar} size={36} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', gap: S.sm, alignItems: 'baseline' }}>
                  <T v="foot" style={{ fontWeight: '700' }}>
                    {p.author}
                  </T>
                  <T v="cap" tone={3}>
                    {p.time}
                  </T>
                </View>
                <T v="foot" tone={2} numberOfLines={2} style={{ marginTop: 2 }}>
                  {p.text || 'Publicou um anexo'}
                </T>
              </View>
              <View style={{ alignItems: 'center', gap: 2 }}>
                <Icon name="heart" size={16} color={C.text3} />
                <T v="cap" tone={3}>
                  {p.likes + (s.liked.includes(p.id) ? 1 : 0)}
                </T>
              </View>
            </Press>
          ))}
        </View>
      </Section>

      <Demo>VX são pontos virtuais, sem valor em dinheiro. Jogadores, salas, liga e campeonatos são de demonstração.</Demo>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: PAD, flexDirection: 'row', alignItems: 'center', gap: S.sm, marginBottom: S.xl },
  ringLevel: { position: 'absolute', bottom: -4, alignSelf: 'center', minWidth: 22, height: 16, paddingHorizontal: 4, borderRadius: 8, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.bg },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, height: 44, borderRadius: 22, backgroundColor: tint(AREA.compete, 0.12) },
  badge: { position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: AREA.community, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.bg },
  hero: { height: HERO_H, borderRadius: RAD, padding: S.xl, overflow: 'hidden', backgroundColor: C.surface },
  heroMark: { position: 'absolute', right: -8, top: -26, fontFamily: F.displayBlack, fontSize: 170, lineHeight: 180 },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(11,12,15,0.55)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, minHeight: 40, borderRadius: 20 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: S.md },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: N[4] },
  quick: { flexDirection: 'row', gap: S.sm, marginHorizontal: PAD, marginTop: S.xl },
  quickMain: { flexDirection: 'row', alignItems: 'center', gap: S.md, backgroundColor: C.score, borderRadius: RAD, paddingHorizontal: S.lg, minHeight: 68 },
  quickIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.onScore, alignItems: 'center', justifyContent: 'center' },
  quickSide: { width: 76, backgroundColor: C.surface, borderRadius: RAD, alignItems: 'center', justifyContent: 'center' },
  card: { marginHorizontal: PAD, backgroundColor: C.surface, borderRadius: RAD, paddingHorizontal: S.lg },
  tier: { width: 96, alignItems: 'center', gap: S.sm, paddingVertical: S.md, paddingHorizontal: S.sm, borderRadius: R.md + 4, backgroundColor: C.surface, borderWidth: 1.5, borderColor: 'transparent' },
  tierIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 64 },
  line: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: N[4] },
  rowIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  claim: { backgroundColor: C.score, paddingHorizontal: 14, minHeight: 36, borderRadius: 18, justifyContent: 'center' },
  go: { backgroundColor: C.raised, paddingHorizontal: 16, minHeight: 36, borderRadius: 18, justifyContent: 'center' },
  leagueRow: { flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 48, paddingHorizontal: S.sm, marginHorizontal: -S.sm, borderRadius: R.md + 2 },
  leagueMe: { backgroundColor: tint(C.score, 0.1) },
  onDot: { position: 'absolute', right: 0, bottom: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: AREA.community, borderWidth: 2, borderColor: C.surface },
  roomCard: { width: 156, backgroundColor: C.surface, borderRadius: R.md + 4, overflow: 'hidden' },
  roomTop: { height: 84, alignItems: 'center', justifyContent: 'center' },
  sub: { marginHorizontal: PAD, marginTop: S.xxl, padding: S.xl, borderRadius: RAD, backgroundColor: '#1A1B14', borderWidth: 1, borderColor: tint(C.score, 0.3), overflow: 'hidden' },
  subMark: { position: 'absolute', right: -10, top: -18, fontFamily: F.displayBlack, fontSize: 120, lineHeight: 130, color: tint(C.score, 0.07) },
  crown: { width: 30, height: 30, borderRadius: 9, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center' },
  postCard: { flexDirection: 'row', alignItems: 'center', gap: S.md, backgroundColor: C.surface, borderRadius: R.md + 4, padding: S.md },
});
