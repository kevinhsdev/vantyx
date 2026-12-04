import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Avatar, RoomRow } from '@/broadcast';
import { MODES, MODE_TAG, PLAYERS, TOURNAMENTS, type Mode } from '@/data';
import { useStore } from '@/store';
import { AREA, C, F, MODE_HUE, N, PAD, R, S, tint } from '@/theme';
import { Bar, Button, Demo, Icon, LiveTag, Press, Screen, Segmented, Stamp, T, haptic } from '@/ui';

const TABS = ['Salas', 'Campeonatos', 'Jogadores'] as const;
type Tab = (typeof TABS)[number];
const hueOf = (m: string) => MODE_HUE[m] ?? C.text;

export default function Competitivo() {
  const params = useLocalSearchParams<{ aba?: Tab }>();
  const s = useStore();
  const [tab, setTab] = useState<Tab>(params.aba && TABS.includes(params.aba) ? params.aba : 'Salas');
  const [mode, setMode] = useState('Todas');
  const [invited, setInvited] = useState<string[]>([]);
  const rooms = mode === 'Todas' ? s.rooms : s.rooms.filter((r) => r.mode === mode);
  const open = s.rooms.filter((r) => r.state !== 'concluída');
  const spotlight = open.find((r) => r.state === 'ao vivo') ?? open.find((r) => r.filled < r.cap);
  const ranked = [...PLAYERS].sort((a, b) => b.points - a.points);

  return (
    <Screen
      title="Competitivo"
      icon="compete"
      accent={AREA.compete}
      right={
        <Press onPress={() => router.push('/criar-sala')} accessibilityRole="button" accessibilityLabel="Criar sala" style={styles.add}>
          <Icon name="plus" size={22} color={C.onScore} />
        </Press>
      }>
      <Segmented items={TABS} value={tab} onChange={setTab} />

      {tab === 'Salas' && (
        <Animated.View key="salas" entering={FadeIn.duration(220)}>
          {/* Destaque: a sala ao vivo, ou a próxima com vaga */}
          {spotlight && (
            <Press
              onPress={() => router.push(`/sala/${spotlight.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Destaque: ${spotlight.title}`}
              style={[styles.hero, { backgroundColor: tint(hueOf(spotlight.mode), 0.14), borderColor: tint(hueOf(spotlight.mode), 0.3) }]}>
              <T style={[styles.watermark, { color: tint(hueOf(spotlight.mode), 0.16) }]}>{MODE_TAG[spotlight.mode]}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
                {spotlight.state === 'ao vivo' ? <LiveTag label="Agora" /> : <T v="foot" style={{ color: hueOf(spotlight.mode), fontWeight: '700' }}>Próxima · {spotlight.when}</T>}
                <T v="foot" tone={2}>{spotlight.mode}</T>
              </View>
              <T v="d3" style={{ marginTop: S.sm }} numberOfLines={1}>{spotlight.title}</T>
              <T v="foot" tone={2} style={{ marginTop: 2 }}>Host {spotlight.host} · {spotlight.privacy}</T>
              <View style={{ marginTop: S.lg }}>
                <Bar value={spotlight.filled / spotlight.cap} color={hueOf(spotlight.mode)} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: S.md, gap: S.md }}>
                <View style={{ flexDirection: 'row' }}>
                  {PLAYERS.slice(0, Math.min(4, spotlight.filled)).map((p, i) => (
                    <View key={p.id} style={{ marginLeft: i ? -10 : 0 }}>
                      <Avatar id={p.avatar} size={28} ring={C.surface} />
                    </View>
                  ))}
                </View>
                <T v="foot" tone={2} style={{ flex: 1 }}>{spotlight.filled} de {spotlight.cap} jogadores</T>
                <View style={styles.cta}>
                  <T v="foot" tone="on" style={{ fontWeight: '700' }}>{s.joined.includes(spotlight.id) ? 'Ver sala' : 'Entrar'}</T>
                </View>
              </View>
            </Press>
          )}

          {/* Modos: cartões coloridos com quantas salas estão abertas */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PAD, gap: S.sm }} style={{ marginTop: S.lg }}>
            {['Todas', ...MODES].map((m) => {
              const on = mode === m;
              const hue = m === 'Todas' ? C.text : hueOf(m);
              const count = m === 'Todas' ? open.length : open.filter((r) => r.mode === m).length;
              return (
                <Press
                  key={m}
                  onPress={() => {
                    if (!on) haptic.tap();
                    setMode(m);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${m}, ${count} salas`}
                  style={[styles.modeCard, { backgroundColor: on ? hue : C.surface }]}>
                  {m === 'Todas' ? (
                    <View style={{ height: 24, justifyContent: 'center' }}>
                      <Icon name="compete" size={20} color={on ? C.onScore : hue} />
                    </View>
                  ) : (
                    <T v="d4" style={{ color: on ? C.onScore : hue }}>{MODE_TAG[m as Mode]}</T>
                  )}
                  <T v="cap" numberOfLines={1} style={{ color: on ? C.onScore : C.text, fontWeight: '600' }}>{m}</T>
                  <T v="cap" style={{ color: on ? C.onScore : C.text3 }}>{count} {count === 1 ? 'sala' : 'salas'}</T>
                </Press>
              );
            })}
          </ScrollView>

          <View style={styles.listHead}>
            <T v="d4" accessibilityRole="header">{mode === 'Todas' ? 'Salas abertas' : `Salas de ${mode}`}</T>
            <T v="foot" tone={3}>{rooms.length}</T>
          </View>
          {rooms.map((r, i) => (
            <RoomRow key={r.id} index={i} room={r} joined={s.joined.includes(r.id)} onPress={() => router.push(`/sala/${r.id}`)} />
          ))}
          {rooms.length === 0 && (
            <View style={{ paddingHorizontal: PAD, paddingVertical: S.xxl, alignItems: 'flex-start', gap: S.md }}>
              <T v="d3">Nenhuma sala de {mode} agora</T>
              <T v="callout" tone={2}>Abra a primeira. Quem segue {mode} no VANTYX vê sua sala na hora.</T>
              <Button label={`Criar sala de ${mode}`} icon="plus" onPress={() => router.push(`/criar-sala?modo=${encodeURIComponent(mode)}`)} style={{ marginTop: S.sm }} />
            </View>
          )}
          <Demo />
        </Animated.View>
      )}

      {tab === 'Campeonatos' && (
        <Animated.View key="camps" entering={FadeIn.duration(220)} style={{ marginTop: S.xl, gap: S.md }}>
          {TOURNAMENTS.map((t) => {
            const inn = s.tournaments.includes(t.id);
            const teams = t.teams + (inn ? 1 : 0);
            const full = teams >= t.cap;
            const hue = hueOf(t.mode);
            return (
              <Press key={t.id} onPress={() => router.push(`/campeonato/${t.id}`)} accessibilityRole="button" accessibilityLabel={`${t.name}, ${t.date}`} style={styles.cup}>
                <View style={[styles.cupBanner, { backgroundColor: tint(hue, 0.16) }]}>
                  <T style={[styles.watermark, { color: tint(hue, 0.18), top: -6 }]}>{MODE_TAG[t.mode]}</T>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={[styles.pill, { backgroundColor: tint(hue, 0.22) }]}>
                      <T v="cap" style={{ color: hue, fontWeight: '700' }}>{t.mode}</T>
                    </View>
                    {inn ? <Stamp kind="inscrito" /> : full ? <Stamp kind="cheio" /> : null}
                  </View>
                  <T v="d3" style={{ marginTop: S.md }} numberOfLines={1}>{t.name}</T>
                  <T v="foot" tone={2} style={{ marginTop: 2 }}>{t.date}</T>
                </View>
                <View style={{ padding: S.lg, gap: S.md }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <T v="foot" tone={2}>{teams} de {t.cap} {t.mode === 'Duplas' ? 'duplas' : 'vagas'}</T>
                    <T v="foot" tone={3}>{full ? 'Lotado' : `${t.cap - teams} livres`}</T>
                  </View>
                  <Bar value={teams / t.cap} height={4} color={hue} />
                  <View style={{ flexDirection: 'row', gap: S.lg }}>
                    <View style={styles.meta}>
                      <Icon name="flag" size={14} color={C.text3} />
                      <T v="cap" tone={2}>{t.format}</T>
                    </View>
                    <View style={[styles.meta, { flex: 1 }]}>
                      <Icon name="medal" size={14} color={C.score} />
                      <T v="cap" tone={2} numberOfLines={1}>{t.prize}</T>
                    </View>
                  </View>
                </View>
              </Press>
            );
          })}
          <Demo>Campeonatos de demonstração. Sem apostas, depósitos ou prêmios em dinheiro.</Demo>
        </Animated.View>
      )}

      {tab === 'Jogadores' && (
        <Animated.View key="players" entering={FadeIn.duration(220)} style={{ marginTop: S.xl }}>
          {/* Pódio: 2º, 1º, 3º */}
          <View style={styles.podium}>
            {[ranked[1], ranked[0], ranked[2]].map((p, i) => {
              const place = [2, 1, 3][i];
              const h = [92, 124, 72][i];
              const medal = ['#C9CED6', C.score, '#E0A36B'][i];
              return (
                <Press key={p.id} onPress={() => router.push(`/jogador/${p.id}`)} accessibilityRole="button" accessibilityLabel={`${place}º lugar, ${p.nick}, ${p.points} pontos`} highlight={false} style={{ flex: 1, alignItems: 'center' }}>
                  <Avatar id={p.avatar} size={place === 1 ? 68 : 54} ring={medal} />
                  <T v="title" numberOfLines={1} style={{ marginTop: S.sm, fontSize: 15 }}>{p.nick}</T>
                  <T v="cap" tone={3}>{p.points.toLocaleString('pt-BR')} pts</T>
                  <View style={[styles.step, { height: h, backgroundColor: tint(medal, place === 1 ? 0.3 : 0.18) }]}>
                    <T style={{ fontFamily: F.display, fontSize: 34, color: medal }}>{place}</T>
                  </View>
                </Press>
              );
            })}
          </View>

          <Press onPress={() => router.push('/rankings')} accessibilityRole="button" style={styles.rankLink}>
            <Icon name="rank" size={18} color={AREA.compete} />
            <T v="foot" style={{ flex: 1, fontWeight: '600' }}>Ranking completo · só partidas confirmadas</T>
            <Icon name="chevron" size={14} color={N[5]} />
          </Press>

          {ranked.slice(3).map((p, i) => {
            const inv = invited.includes(p.id);
            return (
              <View key={p.id} style={styles.row}>
                <Press onPress={() => router.push(`/jogador/${p.id}`)} accessibilityRole="button" accessibilityLabel={`${i + 4}º, ${p.nick}, ${p.level}, ${p.platform}`} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: S.md }}>
                  <T style={{ fontFamily: F.display, fontSize: 20, color: C.text3, width: 24 }}>{i + 4}</T>
                  <View>
                    <Avatar id={p.avatar} size={44} />
                    {p.online && <View style={styles.online} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <T v="title" numberOfLines={1}>{p.nick}</T>
                    <T v="foot" tone={2} numberOfLines={1}>{p.mode} · {p.platform}</T>
                  </View>
                </Press>
                <Press
                  onPress={() => {
                    setInvited((x) => (inv ? x.filter((id) => id !== p.id) : [...x, p.id]));
                    if (!inv) haptic.success();
                  }}
                  feedback="none"
                  accessibilityRole="button"
                  accessibilityLabel={inv ? `Convite enviado para ${p.nick}` : `Convidar ${p.nick}`}
                  style={[styles.invite, inv && { backgroundColor: 'transparent', borderColor: C.line }]}>
                  <T v="foot" style={{ fontWeight: '700', color: inv ? C.text2 : C.text }}>{inv ? 'Convidado' : 'Convidar'}</T>
                </Press>
              </View>
            );
          })}
          <Demo>Perfis de demonstração. Convites não são enviados a ninguém.</Demo>
        </Animated.View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  add: { width: 44, height: 44, borderRadius: R.sm, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center' },
  hero: { marginHorizontal: PAD, marginTop: S.lg, padding: S.lg, borderRadius: R.md, borderWidth: 1, overflow: 'hidden' },
  watermark: { position: 'absolute', right: -4, top: -14, fontFamily: F.display, fontSize: 120, lineHeight: 130 },
  cta: { backgroundColor: C.score, borderRadius: 18, paddingHorizontal: S.lg, minHeight: 36, justifyContent: 'center' },
  modeCard: { width: 92, borderRadius: R.md, padding: S.md, gap: 2 },
  listHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: PAD, marginTop: S.xxl, marginBottom: S.xs },
  cup: { marginHorizontal: PAD, backgroundColor: C.surface, borderRadius: R.md, overflow: 'hidden' },
  cupBanner: { padding: S.lg, overflow: 'hidden' },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  podium: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: PAD, gap: S.sm },
  step: { alignSelf: 'stretch', marginTop: S.sm, borderTopLeftRadius: R.sm, borderTopRightRadius: R.sm, alignItems: 'center', paddingTop: S.sm },
  rankLink: { flexDirection: 'row', alignItems: 'center', gap: S.sm, marginHorizontal: PAD, marginTop: S.lg, marginBottom: S.sm, padding: S.md, backgroundColor: C.surface, borderRadius: R.md },
  row: { marginHorizontal: PAD, minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: S.md, paddingVertical: S.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: N[4] },
  online: { position: 'absolute', right: -2, bottom: -2, width: 12, height: 12, borderRadius: 6, backgroundColor: AREA.community, borderWidth: 2, borderColor: C.bg },
  invite: { minHeight: 36, paddingHorizontal: 12, borderRadius: R.sm, backgroundColor: C.raised, borderWidth: 1, borderColor: C.raised, justifyContent: 'center' },
});
