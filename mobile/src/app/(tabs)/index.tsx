import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { Avatar } from '@/broadcast';
import { LESSONS, MODE_TAG, PLAYERS, TOURNAMENTS, XP_PER_LEVEL, levelOf, rewardAt, type Reward } from '@/data';
import { useStore } from '@/store';
import { AREA, C, F, MODE_HUE, PAD, R, S, tint } from '@/theme';
import { Bar, Demo, Icon, LiveTag, Press, Rolling, Screen, Section, T, ease, haptic, type IconName } from '@/ui';

// Atalhos: o que dá para fazer agora, cada um com a cor da sua área.
const SHORTCUTS: { label: string; icon: IconName; color: string; to: '/aprender' | '/competitivo' | '/criar-sala' | '/comunidade' }[] = [
  { label: 'Aprender', icon: 'learn', color: AREA.learn, to: '/aprender' },
  { label: 'Achar sala', icon: 'search', color: AREA.compete, to: '/competitivo' },
  { label: 'Criar sala', icon: 'plus', color: C.score, to: '/criar-sala' },
  { label: 'Galera', icon: 'community', color: AREA.community, to: '/comunidade' },
];

const REWARD_ICON: Record<Reward['kind'], IconName> = { frame: 'medal', coins: 'bolt', avatar: 'profile', cover: 'image', title: 'flag' };

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

type Feature = { key: string; hue: string; mark: string; kicker: string; title: string; meta: string; cta: string; live?: boolean; progress?: number; go: () => void };

export default function Home() {
  const s = useStore();
  const { width } = useWindowDimensions();
  const level = levelOf(s.xp);
  const into = s.xp % XP_PER_LEVEL;
  const trail = LESSONS.filter((l) => l.trail === s.level);
  const next = trail.find((l) => !s.done.includes(l.id)) ?? LESSONS.find((l) => !s.done.includes(l.id));
  const live = s.rooms.find((r) => r.state === 'ao vivo');
  const today = s.rooms.filter((r) => r.state !== 'concluída').slice(0, 6);
  const cup = TOURNAMENTS[0];
  const partners = PLAYERS.filter((p) => p.online && p.id !== 'p6');
  const cardW = Math.min(width - PAD * 2 - 28, 420);
  const [page, setPage] = useState(0);
  const unread = s.threads.reduce((n, t) => n + (t.muted ? 0 : t.unread), 0);
  const reward = rewardAt(level + 1);
  const track = [1, 2, 3, 4].map((i) => ({ lv: level + i, r: rewardAt(level + i) }));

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

  // Destaques: o que vale a pena agora, cada um com a cor do que é.
  const features: Feature[] = [
    ...(next
      ? [{ key: 'aula', hue: AREA.learn, mark: '', kicker: `Continuar · ${next.trail}`, title: next.title, meta: `${next.min} min · +${next.xp} XP`, cta: 'Começar aula', progress: trail.filter((l) => s.done.includes(l.id)).length / Math.max(1, trail.length), go: () => router.push(`/aula/${next.id}`) }]
      : []),
    ...(live
      ? [{ key: 'live', hue: MODE_HUE[live.mode] ?? AREA.compete, mark: MODE_TAG[live.mode], kicker: live.mode, title: live.title, meta: `${live.filled}/${live.cap} jogadores · host ${live.host}`, cta: 'Entrar agora', live: true, go: () => router.push(`/sala/${live.id}`) }]
      : []),
    { key: 'cup', hue: MODE_HUE[cup.mode] ?? C.score, mark: MODE_TAG[cup.mode], kicker: `Campeonato · ${cup.date}`, title: cup.name, meta: `${cup.teams + (s.tournaments.includes(cup.id) ? 1 : 0)}/${cup.cap} duplas · ${cup.prize}`, cta: s.tournaments.includes(cup.id) ? 'Ver chave' : 'Inscrever dupla', go: () => router.push(`/campeonato/${cup.id}`) },
  ];

  return (
    <Screen>
      {/* Cabeçalho pessoal: você no centro, não a marca */}
      <View style={styles.head}>
        <Press onPress={() => router.push('/perfil')} accessibilityRole="button" accessibilityLabel="Abrir perfil" highlight={false} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md, flex: 1 }}>
          <Avatar id={s.avatar} size={46} ring={C.score} />
          <View style={{ flex: 1 }}>
            <T v="foot" tone={2}>{greeting()},</T>
            <T v="d3" numberOfLines={1}>{s.nick}</T>
          </View>
        </Press>
        <View style={styles.streak} accessibilityLabel={`${s.streak} dias seguidos`}>
          <Icon name="flame" size={16} color={AREA.compete} />
          <T v="title" style={{ color: AREA.compete }}>{s.streak}</T>
        </View>
        <Press onPress={() => router.push('/conversas')} accessibilityRole="button" accessibilityLabel={unread ? `Conversas, ${unread} não lidas` : 'Conversas'} style={styles.round}>
          <Icon name="chat" size={20} />
          {!!unread && (
            <View style={styles.badge}>
              <T v="cap" style={{ color: C.onScore, fontWeight: '700', fontSize: 11 }}>{unread}</T>
            </View>
          )}
        </Press>
      </View>

      {/* Rumo ao próximo nível: a recompensa é o motivo para jogar mais uma */}
      <View style={styles.status}>
        <Press onPress={() => router.push('/perfil')} accessibilityRole="button" accessibilityLabel={`Nível ${level}, ${into} de ${XP_PER_LEVEL} XP. Próxima recompensa: ${reward.name}`} highlight={false} scaleTo={0.99} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
          <View style={styles.levelBox}>
            <T v="cap" tone="on" style={{ fontWeight: '700', fontSize: 10 }}>NÍVEL</T>
            <Rolling value={level} size={30} color={C.onScore} family={F.display} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="foot" tone={2}>No nível {level + 1} você ganha</T>
            <T v="d4" numberOfLines={1} style={{ marginTop: 2 }}>{reward.name}</T>
          </View>
          <View style={styles.gift}>
            <Icon name="gift" size={22} color={C.score} />
          </View>
        </Press>
        <View style={{ marginTop: S.lg }}>
          <Bar value={into / XP_PER_LEVEL} height={8} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: S.sm }}>
            <T v="cap" style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>{into} / {XP_PER_LEVEL} XP</T>
            <T v="cap" tone={3}>faltam {XP_PER_LEVEL - into} XP</T>
          </View>
        </View>
        {/* Trilha das próximas recompensas */}
        <View style={styles.track}>
          <View style={styles.trackLine} />
          {track.map(({ lv, r }, i) => (
            <View key={lv} style={{ flex: 1, alignItems: 'center' }}>
              <View style={[styles.trackNode, i === 0 ? { backgroundColor: C.score } : { backgroundColor: C.raised }]}>
                <Icon name={REWARD_ICON[r.kind]} size={16} color={i === 0 ? C.onScore : C.text2} />
              </View>
              <T v="cap" tone={i === 0 ? 1 : 3} style={{ marginTop: 6, fontWeight: i === 0 ? '700' : '500' }}>Nv {lv}</T>
              <T v="cap" tone={3} numberOfLines={1} style={{ fontSize: 11, paddingHorizontal: 2 }}>{r.name}</T>
            </View>
          ))}
        </View>
      </View>

      {/* Missões do dia: o jeito rápido de subir */}
      <View style={styles.missions}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: S.xs }}>
          <T v="title">Missões de hoje</T>
          <T v="cap" tone={3}>{missions.filter((m) => s.claimed.includes(m.id)).length}/{missions.length} resgatadas</T>
        </View>
        {missions.map((m, i) => {
          const claimed = s.claimed.includes(m.id);
          return (
            <Animated.View key={m.id} layout={LinearTransition.duration(240).easing(ease)} style={[styles.mission, i > 0 && styles.missionLine]}>
              <View style={[styles.missionIcon, { backgroundColor: tint(m.color, 0.16) }]}>
                <Icon name={claimed ? 'check' : m.icon} size={16} color={m.color} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="callout" tone={claimed ? 3 : 1} style={claimed && { textDecorationLine: 'line-through' }}>{m.label}</T>
                <T v="cap" tone={3}>{m.progress !== undefined && !m.done ? `${m.progress}/3 · ` : ''}+{m.xp} XP</T>
              </View>
              {claimed ? (
                <Animated.View entering={FadeIn.duration(220)}>
                  <T v="cap" tone={3} style={{ fontWeight: '600' }}>Resgatado</T>
                </Animated.View>
              ) : m.done ? (
                <Press onPress={() => claim(m.id, m.xp)} feedback="none" accessibilityRole="button" accessibilityLabel={`Resgatar ${m.xp} XP`} style={styles.claim}>
                  <T v="foot" tone="on" style={{ fontWeight: '700' }}>Resgatar</T>
                </Press>
              ) : (
                <Press onPress={m.go} accessibilityRole="button" accessibilityLabel={m.label} style={styles.go}>
                  <T v="foot" style={{ fontWeight: '600' }}>Ir</T>
                </Press>
              )}
            </Animated.View>
          );
        })}
      </View>

      {/* Destaques em carrossel, com a ponta do próximo aparecendo */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={cardW + S.md} decelerationRate="fast"
        onScroll={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / (cardW + S.md)))}
        scrollEventThrottle={32}
        contentContainerStyle={{ paddingHorizontal: PAD, gap: S.md }}
        style={{ marginTop: S.xl }}>
        {features.map((f) => (
          <Press key={f.key} onPress={f.go} accessibilityRole="button" accessibilityLabel={`${f.kicker}: ${f.title}`} style={[styles.feature, { width: cardW, backgroundColor: tint(f.hue, 0.15), borderColor: tint(f.hue, 0.32) }]}>
            <T style={[styles.watermark, { color: tint(f.hue, 0.16) }]}>{f.mark}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
              {f.live && <LiveTag label="Agora" />}
              <T v="foot" style={{ color: f.hue, fontWeight: '700' }} numberOfLines={1}>{f.kicker}</T>
            </View>
            <T v="d2" style={{ marginTop: S.sm }} numberOfLines={2}>{f.title}</T>
            <T v="foot" tone={2} style={{ marginTop: S.xs }} numberOfLines={1}>{f.meta}</T>
            <View style={{ flex: 1 }} />
            {f.progress !== undefined && (
              <View style={{ marginBottom: S.md }}>
                <Bar value={f.progress} height={4} color={f.hue} />
              </View>
            )}
            <View style={styles.ctaRow}>
              <View style={[styles.cta, { backgroundColor: f.key === 'aula' ? C.score : C.text }]}>
                <Icon name={f.key === 'aula' ? 'play' : 'chevron'} size={14} color={C.onScore} />
                <T v="foot" tone="on" style={{ fontWeight: '700' }}>{f.cta}</T>
              </View>
            </View>
          </Press>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {features.map((f, i) => (
          <Animated.View key={f.key} layout={LinearTransition.duration(220).easing(ease)} style={[styles.dot, i === page && { width: 18, backgroundColor: C.text }]} />
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: S.sm, marginHorizontal: PAD, marginTop: S.lg }}>
        {SHORTCUTS.map((a) => (
          <Press key={a.label} onPress={() => router.push(a.to)} accessibilityRole="button" accessibilityLabel={a.label} style={styles.shortcut}>
            <View style={[styles.shortcutIcon, { backgroundColor: tint(a.color, 0.16) }]}>
              <Icon name={a.icon} size={22} color={a.color} />
            </View>
            <T v="cap" numberOfLines={1} style={{ fontWeight: '600' }}>{a.label}</T>
          </Press>
        ))}
      </View>

      {/* Salas de hoje como cartões de jogo, lado a lado */}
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
                  <T v="title" numberOfLines={1} style={{ fontSize: 15 }}>{r.title}</T>
                  <T v="cap" tone={2} numberOfLines={1}>{r.when}</T>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, marginTop: 4 }}>
                    <View style={{ flex: 1 }}>
                      <Bar value={r.filled / r.cap} height={3} color={joined ? C.score : hue} />
                    </View>
                    <T v="cap" tone={3} style={{ fontVariant: ['tabular-nums'] }}>{r.filled}/{r.cap}</T>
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
            <T v="foot" style={{ color: C.score, fontWeight: '700' }}>VANTYX Org</T>
          </View>
          <T v="d3" style={{ marginTop: S.md, maxWidth: 260 }}>Organize treinos e campeonatos de verdade</T>
          <View style={{ gap: 6, marginTop: S.md }}>
            {['Até 20 salas com 100 jogadores', 'Chaves e check-in automático', 'Comunidades privadas'].map((b) => (
              <View key={b} style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
                <Icon name="check" size={14} color={C.score} />
                <T v="foot" tone={2}>{b}</T>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: S.lg }}>
            <T v="foot" tone={2}>
              <T v="title">R$ 19,90</T>/mês
            </T>
            <View style={[styles.cta, { backgroundColor: C.score }]}>
              <T v="foot" tone="on" style={{ fontWeight: '700' }}>Ver planos</T>
              <Icon name="chevron" size={12} color={C.onScore} />
            </View>
          </View>
        </Press>
      )}

      <Section title="Parceiros online" icon="community" color={AREA.community} action="Jogadores" onAction={() => router.push('/competitivo?aba=Jogadores')}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PAD, gap: S.lg }}>
          {partners.map((p) => (
            <Press key={p.id} onPress={() => router.push(`/jogador/${p.id}`)} accessibilityRole="button" accessibilityLabel={`${p.nick}, ${p.note ?? p.mode}`} highlight={false} style={{ width: 72, alignItems: 'center' }}>
              <View>
                <Avatar id={p.avatar} size={60} ring={AREA.community} />
                <View style={styles.onDot} />
              </View>
              <T v="cap" numberOfLines={1} style={{ marginTop: S.sm, fontWeight: '600' }}>{p.nick}</T>
              <T v="cap" tone={3} numberOfLines={1}>{p.mode}</T>
            </Press>
          ))}
        </ScrollView>
      </Section>

      {/* Prévia da comunidade: um motivo para abrir a aba */}
      <Section title="Na comunidade" icon="chat" color={AREA.community} action="Abrir" onAction={() => router.push('/comunidade')}>
        <View style={{ marginHorizontal: PAD, gap: S.sm }}>
          {s.posts.slice(0, 2).map((p) => (
            <Press key={p.id} onPress={() => router.push('/comunidade')} accessibilityRole="button" accessibilityLabel={`Post de ${p.author}`} style={styles.postCard}>
              <Avatar id={p.avatar} size={36} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', gap: S.sm, alignItems: 'baseline' }}>
                  <T v="foot" style={{ fontWeight: '700' }}>{p.author}</T>
                  <T v="cap" tone={3}>{p.time}</T>
                </View>
                <T v="foot" tone={2} numberOfLines={2} style={{ marginTop: 2 }}>{p.text || 'Publicou um anexo'}</T>
              </View>
              <View style={{ alignItems: 'center', gap: 2 }}>
                <Icon name="heart" size={16} color={C.text3} />
                <T v="cap" tone={3}>{p.likes + (s.liked.includes(p.id) ? 1 : 0)}</T>
              </View>
            </Press>
          ))}
        </View>
      </Section>

      <Demo>VX são pontos virtuais, sem valor em dinheiro. Jogadores, salas e campeonatos são de demonstração.</Demo>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: PAD, flexDirection: 'row', alignItems: 'center', gap: S.md, marginBottom: S.lg },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  status: { marginHorizontal: PAD, backgroundColor: C.surface, borderRadius: R.md, padding: S.lg },
  levelBox: { width: 58, height: 58, borderRadius: R.sm, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center' },
  gift: { width: 46, height: 46, borderRadius: 23, backgroundColor: tint(C.score, 0.14), alignItems: 'center', justifyContent: 'center' },
  track: { flexDirection: 'row', marginTop: S.lg, paddingTop: S.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  trackNode: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  trackLine: { position: 'absolute', top: S.lg + 16, left: '12.5%', right: '12.5%', height: 2, backgroundColor: C.raised },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, height: 36, borderRadius: 18, backgroundColor: tint(AREA.compete, 0.12) },
  badge: { position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: AREA.community, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.bg },
  missions: { marginHorizontal: PAD, marginTop: S.md, backgroundColor: C.surface, borderRadius: R.md, paddingHorizontal: S.lg, paddingTop: S.lg, paddingBottom: S.sm },
  mission: { flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 56 },
  missionLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  missionIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  claim: { backgroundColor: C.score, paddingHorizontal: 14, minHeight: 34, borderRadius: 17, justifyContent: 'center' },
  go: { backgroundColor: C.raised, paddingHorizontal: 16, minHeight: 34, borderRadius: 17, justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: S.md },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.line },
  sub: { marginHorizontal: PAD, marginTop: S.xxl, padding: S.lg, borderRadius: R.md, backgroundColor: '#1A1B14', borderWidth: 1, borderColor: tint(C.score, 0.3), overflow: 'hidden' },
  subMark: { position: 'absolute', right: -10, top: -18, fontFamily: F.displayBlack, fontSize: 120, lineHeight: 130, color: tint(C.score, 0.07) },
  crown: { width: 30, height: 30, borderRadius: 9, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center' },
  feature: { height: 220, borderRadius: R.md, borderWidth: 1, padding: S.lg, overflow: 'hidden' },
  watermark: { position: 'absolute', right: -6, bottom: -30, fontFamily: F.display, fontSize: 150, lineHeight: 160 },
  ctaRow: { flexDirection: 'row' },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, minHeight: 38, borderRadius: 19 },
  shortcut: { flex: 1, backgroundColor: C.surface, borderRadius: R.md, paddingVertical: S.md, alignItems: 'center', gap: S.sm },
  shortcutIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  roomCard: { width: 156, backgroundColor: C.surface, borderRadius: R.md, overflow: 'hidden' },
  roomTop: { height: 84, alignItems: 'center', justifyContent: 'center' },
  onDot: { position: 'absolute', right: 2, bottom: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: AREA.community, borderWidth: 2, borderColor: C.bg },
  postCard: { flexDirection: 'row', alignItems: 'center', gap: S.md, backgroundColor: C.surface, borderRadius: R.md, padding: S.md },
});
