import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { LESSONS, LEVELS, type Level } from '@/data';
import { useStore } from '@/store';
import { AREA, C, N, PAD, R, S, tint } from '@/theme';
import { Chip, Icon, Press, Rolling, Screen, T, type IconName } from '@/ui';

// Cada trilha tem um tom próprio dentro do azul do Aprender, do mais claro ao mais intenso.
const TRAIL_HUE: Record<Level, string> = { Iniciante: '#7EE0B5', Intermediário: AREA.learn, Avançado: '#C9A7FF', Competitivo: '#FF9F7A' };

function Ring({ value, size = 84, stroke = 7, color }: { value: number; size?: number; stroke?: number; color: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={N[4]} strokeWidth={stroke} fill="none" />
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${c * Math.max(0.001, value)} ${c}`} />
    </Svg>
  );
}

function StatTile({ icon, color, value, label }: { icon: IconName; color: string; value: number; label: string }) {
  return (
    <View style={styles.tile}>
      <Icon name={icon} size={18} color={color} />
      <Rolling value={value} size={26} />
      <T v="cap" tone={3}>{label}</T>
    </View>
  );
}

export default function Aprender() {
  const s = useStore();
  const [trail, setTrail] = useState<Level>(s.level);
  const mineLessons = LESSONS.filter((l) => l.trail === s.level);
  const next = mineLessons.find((l) => !s.done.includes(l.id)) ?? LESSONS.find((l) => !s.done.includes(l.id));
  const lessons = LESSONS.filter((l) => l.trail === trail);
  const nextHere = lessons.find((l) => !s.done.includes(l.id))?.id;
  const doneMine = mineLessons.filter((l) => s.done.includes(l.id)).length;
  const hue = TRAIL_HUE[trail];

  return (
    <Screen title="Aprender" icon="learn" accent={AREA.learn}>
      {/* Continuar: a próxima aula da sua trilha, com o progresso em anel */}
      {next && (
        <Press onPress={() => router.push(`/aula/${next.id}`)} accessibilityRole="button" accessibilityLabel={`Continuar: ${next.title}`} style={styles.hero}>
          <View style={{ flex: 1 }}>
            <T v="foot" style={{ color: AREA.learn, fontWeight: '700' }}>Continuar · {next.trail}</T>
            <T v="d3" style={{ marginTop: S.xs }} numberOfLines={2}>{next.title}</T>
            <T v="foot" tone={2} style={{ marginTop: S.xs }}>{next.min} min · {next.steps.length} passos · +{next.xp} XP</T>
            <View style={styles.playRow}>
              <View style={styles.play}>
                <Icon name="play" size={16} color={C.onScore} />
              </View>
              <T v="title">Começar aula</T>
            </View>
          </View>
          <View style={{ alignItems: 'center', justifyContent: 'center' }}>
            <Ring value={mineLessons.length ? doneMine / mineLessons.length : 0} color={AREA.learn} />
            <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
              <T v="d4">{doneMine}/{mineLessons.length}</T>
              <T v="cap" tone={3}>trilha</T>
            </View>
          </View>
        </Press>
      )}

      <View style={{ flexDirection: 'row', gap: S.sm, marginHorizontal: PAD, marginTop: S.md }}>
        <StatTile icon="check" color={AREA.learn} value={s.done.length} label="aulas feitas" />
        <StatTile icon="bolt" color={C.score} value={s.done.length * 250} label="XP em aulas" />
        <StatTile icon="flame" color={AREA.compete} value={s.streak} label="dias seguidos" />
      </View>

      {/* Trilhas: uma por vez, para a lista não virar um paredão */}
      <T v="d4" style={{ paddingHorizontal: PAD, marginTop: S.xxl, marginBottom: S.md }} accessibilityRole="header">Trilhas</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PAD, gap: S.sm }}>
        {LEVELS.map(({ id }) => {
          const all = LESSONS.filter((l) => l.trail === id);
          const d = all.filter((l) => s.done.includes(l.id)).length;
          return <Chip key={id} label={`${id} ${d}/${all.length}`} on={trail === id} onPress={() => setTrail(id)} />;
        })}
      </ScrollView>

      <Animated.View key={trail} entering={FadeIn.duration(220)} style={{ marginTop: S.lg }}>
        <View style={{ paddingHorizontal: PAD, marginBottom: S.md, flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: hue }} />
          <T v="foot" tone={2} style={{ flex: 1 }}>{LEVELS.find((l) => l.id === trail)?.hint}</T>
          {trail === s.level && <T v="foot" tone="score" style={{ fontWeight: '700' }}>Sua trilha</T>}
        </View>

        {/* Caminho: bolinhas ligadas por uma linha, feita, próxima ou a fazer */}
        {lessons.map((l, i) => {
          const isDone = s.done.includes(l.id);
          const isNext = l.id === nextHere;
          const last = i === lessons.length - 1;
          return (
            <Press
              key={l.id}
              onPress={() => router.push(`/aula/${l.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Aula ${i + 1}: ${l.title}, ${l.min} minutos${isDone ? ', concluída' : isNext ? ', próxima' : ''}`}
              highlight={false}
              style={styles.step}>
              <View style={styles.rail}>
                <View style={[styles.node, isDone && { backgroundColor: hue, borderColor: hue }, isNext && { backgroundColor: C.score, borderColor: C.score }]}>
                  {isDone ? (
                    <Icon name="check" size={14} color={C.onScore} />
                  ) : isNext ? (
                    <Icon name="play" size={13} color={C.onScore} />
                  ) : (
                    <T v="cap" tone={3} style={{ fontWeight: '700' }}>{i + 1}</T>
                  )}
                </View>
                {!last && <View style={[styles.line, { backgroundColor: isDone ? tint(hue, 0.6) : N[4] }]} />}
              </View>
              <View style={[styles.card, isNext && { backgroundColor: C.raised }]}>
                <T v="title" tone={isDone ? 2 : 1}>{l.title}</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, marginTop: 4 }}>
                  <T v="foot" tone={3}>{l.min} min · {l.steps.length} passos</T>
                  <View style={[styles.badge, { backgroundColor: tint(hue, 0.14) }]}>
                    <T v="cap" style={{ color: hue, fontWeight: '600' }}>Desafio</T>
                  </View>
                </View>
              </View>
            </Press>
          );
        })}
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { marginHorizontal: PAD, padding: S.lg, gap: S.lg, flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: tint(AREA.learn, 0.25) },
  playRow: { flexDirection: 'row', alignItems: 'center', gap: S.sm, marginTop: S.lg },
  play: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center' },
  tile: { flex: 1, backgroundColor: C.surface, borderRadius: R.md, padding: S.md, gap: 4 },
  step: { flexDirection: 'row', paddingHorizontal: PAD, gap: S.md },
  rail: { width: 30, alignItems: 'center' },
  node: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: N[5], alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg, marginTop: S.md },
  line: { flex: 1, width: 2, marginTop: 4, borderRadius: 1 },
  card: { flex: 1, backgroundColor: C.surface, borderRadius: R.md, padding: S.md, marginBottom: S.sm },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
});
