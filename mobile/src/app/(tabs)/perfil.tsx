import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Polygon } from 'react-native-svg';

import { Avatar, Cover, coverColor } from '@/broadcast';
import { ACHIEVEMENTS, HISTORY, PLAYERS, XP_PER_LEVEL, levelOf } from '@/data';
import { useStore } from '@/store';
import { AREA, C, N, PAD, R, S, tint, safeTop } from '@/theme';
import { Bar, Icon, Press, Rolling, Screen, Segmented, Stamp, T, type IconName } from '@/ui';

const DAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const TABS = ['Posts', 'Conquistas', 'Partidas'] as const;

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Rolling value={value} size={24} />
      <T v="cap" tone={3} style={{ marginTop: 2 }}>{label}</T>
    </View>
  );
}

function Badge({ on, progress }: { on: boolean; progress: number }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={52} height={52} viewBox="0 0 44 44">
        <Polygon points="22,2 40,12 40,32 22,42 4,32 4,12" fill={on ? C.score : N[3]} />
        <Polygon points="14,14 20,14 26,26 23,32" fill={on ? C.onScore : N[5]} />
        <Polygon points="25,14 31,14 28,19 31,24 25,24 22,19" fill={on ? C.onScore : N[5]} />
      </Svg>
      {!on && (
        <View style={{ width: 44, marginTop: 6 }}>
          <Bar value={progress} height={3} />
        </View>
      )}
    </View>
  );
}

function MenuRow({ icon, color, label, hint, onPress }: { icon: IconName; color: string; label: string; hint?: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityRole="button" style={styles.menuRow}>
      <View style={[styles.menuIcon, { backgroundColor: tint(color, 0.16) }]}>
        <Icon name={icon} size={18} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <T v="title">{label}</T>
        {hint && <T v="foot" tone={3}>{hint}</T>}
      </View>
      <Icon name="chevron" size={14} color={N[5]} />
    </Press>
  );
}

export default function Perfil() {
  const s = useStore();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Posts');
  const level = levelOf(s.xp);
  const into = s.xp % XP_PER_LEVEL;
  const created = s.rooms.some((r) => r.mine);
  const myPosts = s.posts.filter((p) => p.author === s.nick);
  const progressOf = (need: number) =>
    need > 0 ? s.done.length / need : need === -1 ? Number(created || s.joined.length > 0) : need === -2 ? s.streak / 7 : Number(s.tournaments.length > 0);

  // Sequência: os últimos dias acesos até hoje; hoje acende quando faz uma aula.
  const today = (new Date().getDay() + 6) % 7;
  const doneToday = s.done.length > 4;
  const lit = (i: number) => (i < today ? today - i <= s.streak - (doneToday ? 1 : 0) : i === today && doneToday);

  const tasks = [
    { label: 'Escolher um avatar', done: s.avatarSet, go: () => router.push('/editar-perfil') },
    { label: 'Escrever sua bio', done: s.bio.trim().length > 0, go: () => router.push('/editar-perfil') },
    { label: 'Entrar ou criar uma sala', done: created || s.joined.length > 0, go: () => router.push('/competitivo') },
    { label: 'Adicionar 3 parceiros', done: s.friends.length >= 3, go: () => router.push('/competitivo?aba=Jogadores') },
    { label: 'Fazer sua primeira publicação', done: myPosts.length > 0, go: () => router.push('/comunidade') },
  ];
  const doneTasks = tasks.filter((t) => t.done).length;
  const coverH = 200 + safeTop(insets.top);

  return (
    <Screen>
      {/* Topo: capa com a cor do avatar, avatar grande e o nível preso nele */}
      <View style={{ marginTop: -(safeTop(insets.top) + S.lg), paddingTop: safeTop(insets.top) + S.sm, alignItems: 'center' }}>
        <Cover color={coverColor(s.cover, s.avatar)} height={coverH} />
        <View style={[styles.topBar, { paddingTop: safeTop(insets.top) + S.xs }]}>
          <Press onPress={() => router.push('/rankings')} accessibilityRole="button" accessibilityLabel="Rankings" style={styles.roundBtn}>
            <Icon name="rank" size={18} />
          </Press>
          <View style={{ flexDirection: 'row', gap: S.sm }}>
            <Press onPress={() => router.push('/editar-perfil')} accessibilityRole="button" accessibilityLabel="Editar perfil" style={styles.roundBtn}>
              <Icon name="edit" size={18} />
            </Press>
            <Press onPress={() => router.push('/configuracoes')} accessibilityRole="button" accessibilityLabel="Configurações" style={styles.roundBtn}>
              <Icon name="gear" size={18} />
            </Press>
          </View>
        </View>
        <Press onPress={() => router.push('/editar-perfil')} accessibilityRole="button" accessibilityLabel="Trocar avatar" style={{ marginTop: 56 }}>
          <Animated.View key={s.avatar} entering={FadeIn.duration(260)}>
            <Avatar id={s.avatar} size={112} ring={C.bg} />
          </Animated.View>
          <View style={styles.levelBadge}>
            <T v="label" tone="on" style={{ fontSize: 12 }}>NV {level}</T>
          </View>
        </Press>
        <T v="d2" style={{ marginTop: S.lg }}>{s.nick}</T>
        <T v="foot" tone={2} style={{ marginTop: 4 }}>
          @{s.nick.toLowerCase()} · {s.platform} · {s.region}
        </T>
        <Press onPress={() => router.push('/editar-perfil')} accessibilityRole="button" highlight={false} style={{ marginTop: S.md, paddingHorizontal: PAD + S.lg }}>
          <T v="callout" tone={s.bio ? 1 : 3} style={{ textAlign: 'center' }}>
            {s.bio || 'Toque para escrever sua bio: o que você joga e quando.'}
          </T>
        </Press>
      </View>

      <View style={styles.stats}>
        <Stat value={s.followers} label="Seguidores" />
        <View style={styles.statDiv} />
        <Stat value={94 + s.friends.length} label="Seguindo" />
        <View style={styles.statDiv} />
        <Stat value={37 + s.joined.length} label="Partidas" />
      </View>

      <View style={{ flexDirection: 'row', gap: S.sm, marginHorizontal: PAD, marginTop: S.lg }}>
        <Press onPress={() => router.push('/editar-perfil')} accessibilityRole="button" style={[styles.pill, { flex: 1, backgroundColor: C.text }]}>
          <T v="title" tone="on">Editar perfil</T>
        </Press>
        <Press accessibilityRole="button" accessibilityLabel="Compartilhar perfil" style={[styles.pill, { width: 52, backgroundColor: C.raised }]}>
          <Icon name="share" size={18} />
        </Press>
      </View>

      {/* Quem viu: o motivo para voltar amanhã */}
      <Press onPress={() => router.push('/competitivo?aba=Jogadores')} accessibilityRole="button" style={styles.visitors}>
        <View style={{ flexDirection: 'row' }}>
          {PLAYERS.slice(0, 4).map((p, i) => (
            <View key={p.id} style={{ marginLeft: i ? -12 : 0 }}>
              <Avatar id={p.avatar} size={32} ring={C.surface} />
            </View>
          ))}
        </View>
        <View style={{ flex: 1 }}>
          <T v="title"><T v="title" tone="score">{s.views}</T> jogadores viram seu perfil</T>
          <T v="foot" tone={3}>Nesta semana. Lua.Clutch e mais 3 te seguiram.</T>
        </View>
        <Icon name="chevron" size={14} color={N[5]} />
      </Press>

      {/* Sequência da semana */}
      <View style={styles.card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
            <Icon name="flame" size={20} color={C.score} />
            <T v="d4">{s.streak} dias seguidos</T>
          </View>
          <T v="foot" tone={3}>Recorde: 9</T>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: S.lg }}>
          {DAYS.map((d, i) => {
            const on = lit(i);
            const isToday = i === today;
            return (
              <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                <T v="cap" tone={isToday ? 1 : 3} style={{ fontWeight: isToday ? '700' : '400' }}>{d}</T>
                <View style={[styles.day, on && { backgroundColor: tint(C.score, 0.18) }, isToday && { borderColor: on ? C.score : N[5], borderWidth: 1.5 }]}>
                  {on ? <Icon name="flame" size={16} color={C.score} /> : <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: N[5] }} />}
                </View>
              </View>
            );
          })}
        </View>
        {!doneToday && (
          <Press onPress={() => router.push('/aprender')} accessibilityRole="button" style={styles.cardCta}>
            <T v="foot" style={{ flex: 1 }}>Faça uma aula hoje para chegar a {s.streak + 1} dias</T>
            <T v="foot" tone="score" style={{ fontWeight: '700' }}>Bora</T>
          </Press>
        )}
      </View>

      {/* Nível de aprendizado */}
      <View style={styles.card}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <T v="foot" tone={3}>Nível de aprendizado</T>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: 2 }}>
              <T v="d2" tone="score">{level}</T>
              <T v="foot" tone={2} style={{ marginBottom: 4 }}>{s.xp.toLocaleString('pt-BR')} XP</T>
            </View>
          </View>
          <T v="foot" tone={2}>Faltam {XP_PER_LEVEL - into} XP</T>
        </View>
        <View style={{ marginTop: S.md }}>
          <Bar value={into / XP_PER_LEVEL} />
        </View>
        <T v="cap" tone={3} style={{ marginTop: S.sm }}>Ranking competitivo aparece depois da sua primeira partida confirmada.</T>
      </View>

      {/* Tarefas: progresso visível puxa o próximo passo */}
      {doneTasks < tasks.length && (
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T v="d4">Complete seu perfil</T>
            <T v="foot" tone={2}>{doneTasks} de {tasks.length}</T>
          </View>
          <View style={{ marginTop: S.sm }}>
            <Bar value={doneTasks / tasks.length} height={4} color={AREA.profile} />
          </View>
          <View style={{ marginTop: S.sm }}>
            {tasks.map((t) => (
              <Press key={t.label} onPress={t.go} accessibilityRole="button" accessibilityState={{ checked: t.done }} highlight={!t.done} style={styles.task}>
                <View style={[styles.check, t.done && { backgroundColor: AREA.profile, borderColor: AREA.profile }]}>
                  {t.done && <Icon name="check" size={12} color={C.onScore} />}
                </View>
                <T v="callout" tone={t.done ? 3 : 1} style={{ flex: 1, textDecorationLine: t.done ? 'line-through' : 'none' }}>{t.label}</T>
              </Press>
            ))}
          </View>
        </View>
      )}

      {/* Abas do perfil */}
      <View style={{ marginTop: S.xxl }}>
        <Segmented items={TABS} value={tab} onChange={setTab} />
      </View>

      {tab === 'Posts' && (
        <Animated.View key="posts" entering={FadeIn.duration(220)} style={{ marginTop: S.md }}>
          {myPosts.length === 0 ? (
            <View style={styles.empty}>
              <View style={[styles.menuIcon, { width: 48, height: 48, borderRadius: 24, backgroundColor: tint(AREA.community, 0.16) }]}>
                <Icon name="chat" size={22} color={AREA.community} />
              </View>
              <T v="title" style={{ marginTop: S.md }}>Nenhuma publicação ainda</T>
              <T v="foot" tone={2} style={{ textAlign: 'center', marginTop: 4 }}>Conte um treino ou chame parceiros. Quem posta acha duo mais rápido.</T>
              <Press onPress={() => router.push('/comunidade')} accessibilityRole="button" style={[styles.pill, { backgroundColor: AREA.community, marginTop: S.lg, paddingHorizontal: S.xl }]}>
                <T v="title" tone="on">Publicar agora</T>
              </Press>
            </View>
          ) : (
            myPosts.map((p) => (
              <View key={p.id} style={styles.post}>
                <T v="foot" tone={3}>{p.time}</T>
                <T v="body" style={{ marginTop: 4 }}>{p.text}</T>
                <View style={{ flexDirection: 'row', gap: S.lg, marginTop: S.sm }}>
                  <T v="foot" tone={2}>{p.likes} curtidas</T>
                  <T v="foot" tone={2}>{p.comments} comentários</T>
                </View>
              </View>
            ))
          )}
        </Animated.View>
      )}

      {tab === 'Conquistas' && (
        <Animated.View key="ach" entering={FadeIn.duration(220)} style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: PAD, rowGap: S.xl, marginTop: S.xl }}>
          {ACHIEVEMENTS.map((a) => {
            const pr = Math.min(1, progressOf(a.need));
            const on = pr >= 1;
            return (
              <View key={a.id} style={{ width: '33.33%', alignItems: 'center', gap: S.sm }} accessibilityLabel={`${a.name}${on ? ', desbloqueada' : `, ${Math.round(pr * 100)}%`}`}>
                <Badge on={on} progress={pr} />
                <T v="cap" tone={on ? 1 : 3} style={{ textAlign: 'center' }}>{a.name}</T>
              </View>
            );
          })}
        </Animated.View>
      )}

      {tab === 'Partidas' && (
        <Animated.View key="hist" entering={FadeIn.duration(220)} style={{ marginTop: S.md }}>
          {HISTORY.map((h) => (
            <View key={h.id} style={styles.histRow}>
              <View style={{ flex: 1 }}>
                <T v="title" tone={h.state === 'cancelada' ? 3 : 1}>{h.what}</T>
                <T v="foot" tone={2}>{h.when} · {h.result}</T>
              </View>
              <Stamp kind={h.state} />
            </View>
          ))}
        </Animated.View>
      )}

      <View style={[styles.card, { paddingVertical: S.xs, marginTop: S.xxl }]}>
        <MenuRow icon="rank" color={AREA.compete} label="Rankings" hint="Partidas confirmadas no VANTYX" onPress={() => router.push('/rankings')} />
        <MenuRow icon="crown" color={C.score} label="Assinatura" hint={s.plan === 'Free' ? 'Plano grátis · ver planos' : `${s.plan} ativo`} onPress={() => router.push('/planos')} />
        <MenuRow icon="chat" color={AREA.community} label="Conversas" hint="Grupos e mensagens diretas" onPress={() => router.push('/conversas')} />
        <MenuRow icon="gear" color={C.text2} label="Configurações" hint="Notificações, privacidade e app" onPress={() => router.push('/configuracoes')} />
      </View>
      <T v="cap" tone={3} style={{ paddingHorizontal: PAD, marginTop: S.xl, textAlign: 'center' }}>
        Seguidores e visitas são de demonstração. VANTYX é independente e não é afiliado à Epic Games.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { position: 'absolute', left: PAD, right: PAD, flexDirection: 'row', justifyContent: 'space-between', top: 0, paddingTop: S.sm },
  roundBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(11,12,15,0.45)', alignItems: 'center', justifyContent: 'center' },
  levelBadge: { position: 'absolute', bottom: -8, alignSelf: 'center', backgroundColor: C.score, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, borderWidth: 3, borderColor: C.bg },
  stats: { flexDirection: 'row', alignItems: 'center', marginHorizontal: PAD, marginTop: S.xl },
  statDiv: { width: StyleSheet.hairlineWidth, height: 28, backgroundColor: N[4] },
  pill: { minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  visitors: { flexDirection: 'row', alignItems: 'center', gap: S.md, marginHorizontal: PAD, marginTop: S.xl, padding: S.md, backgroundColor: C.surface, borderRadius: R.md },
  card: { marginHorizontal: PAD, marginTop: S.md, padding: S.lg, backgroundColor: C.surface, borderRadius: R.md },
  cardCta: { flexDirection: 'row', alignItems: 'center', marginTop: S.lg, paddingTop: S.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: N[4] },
  day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: C.raised },
  task: { flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 44, borderRadius: R.sm },
  check: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: N[5], alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingHorizontal: PAD + S.xl, paddingVertical: S.xxl },
  post: { marginHorizontal: PAD, paddingVertical: S.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: N[4] },
  histRow: { marginHorizontal: PAD, minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: S.md, paddingVertical: S.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: N[4] },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 56, paddingHorizontal: S.xs, borderRadius: R.sm },
  menuIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});



