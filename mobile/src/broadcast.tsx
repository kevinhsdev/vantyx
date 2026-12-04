import { useState, type ReactNode } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';

import { MODE_TAG, threadMeta, type Diagram as DiagramKind, type Room } from './data';
import { AREA, C, F, MODE_HUE, N, PAD, R, S, tint } from './theme';
import { Bar, ease, Icon, LiveTag, Press, Rolling, Stamp, T } from './ui';

/* ---------- Marca: o V facetado, vetorizado do logo.png ---------- */

export function Logo({ width = 120, color = C.text }: { width?: number; color?: string }) {
  return (
    <Svg width={width} height={(width * 89) / 120} viewBox="0 0 120 89" accessibilityLabel="VANTYX">
      <Polygon points="0,0 36,0 76,64 60,89" fill={color} />
      <Polygon points="86,0 120,0 104,25 120,50 86,50 70,25" fill={color} />
    </Svg>
  );
}

/* ---------- Avatares facetados a partir do V ---------- */

// 10 avatares ilustrados (DiceBear Notionists, CC0). Redondos, como em rede social.
const AVATARS = [
  require('../assets/avatars/a0.png'),
  require('../assets/avatars/a1.png'),
  require('../assets/avatars/a2.png'),
  require('../assets/avatars/a3.png'),
  require('../assets/avatars/a4.png'),
  require('../assets/avatars/a5.png'),
  require('../assets/avatars/a6.png'),
  require('../assets/avatars/a7.png'),
  require('../assets/avatars/a8.png'),
  require('../assets/avatars/a9.png'),
];
export const AVATAR_COUNT = AVATARS.length;
// Cor de fundo de cada avatar: a capa do perfil herda essa cor.
// Capas que o jogador pode escolher; -1 usa a cor do avatar.
export const COVERS = ['#F2C230', '#FF7A90', '#FF9F7A', '#8FB3FF', '#7EE0B5', '#C9A7FF', '#7FD4E0', '#F4F4F2'];
export const coverColor = (cover: number, avatar: number) => (cover >= 0 ? COVERS[cover % COVERS.length] : AVATAR_BG[avatar % AVATAR_BG.length]);

export const AVATAR_BG = ['#F2C230', '#8FB3F0', '#7FD1AE', '#F29A82', '#B9A3E3', '#E8CFA6', '#9AD0E0', '#F0A6C8', '#C6D47E', '#A9AEB8'];

export function Avatar({ id, size = 44, ring }: { id: number; size?: number; ring?: string }) {
  return (
    <Image
      source={AVATARS[id % AVATARS.length]}
      accessibilityIgnoresInvertColors
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: N[3], borderWidth: ring ? Math.max(2, size / 24) : 0, borderColor: ring }}
    />
  );
}

/* ---------- Caixa com corte diagonal na borda direita (assinatura de placar) ---------- */

export function Cut({ fill, cut = 14, style, children }: { fill: string; cut?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  return (
    <View style={style} onLayout={onLayout}>
      {box.w > 0 && (
        <Svg style={StyleSheet.absoluteFill} width={box.w} height={box.h}>
          <Polygon points={`0,0 ${box.w},0 ${box.w - cut},${box.h} 0,${box.h}`} fill={fill} />
        </Svg>
      )}
      {children}
    </View>
  );
}

/* ---------- Placar do jogador ---------- */

export function ScoreBug({ nick, sub, level, streak, big }: { nick: string; sub: string; level: number; streak: number; big?: boolean }) {
  const h = big ? 92 : 78;
  return (
    <View style={{ flexDirection: 'row', height: h, marginHorizontal: PAD }} accessible accessibilityLabel={`${nick}, nível ${level}, sequência de ${streak} dias`}>
      <View style={{ flex: 1, backgroundColor: C.text, paddingHorizontal: S.lg, justifyContent: 'center' }}>
        <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ fontFamily: F.displayBlack, fontSize: big ? 36 : 30, lineHeight: big ? 36 : 30, color: C.onScore, textTransform: 'uppercase' }}>
          {nick}
        </Text>
        <T v="foot" tone="on" numberOfLines={1} style={{ fontWeight: '600', marginTop: 2 }}>{sub}</T>
      </View>
      <View style={{ width: big ? 96 : 84, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center' }}>
        <Rolling value={level} size={big ? 44 : 38} color={C.onScore} />
        <Text style={styles.bugLabel}>NÍVEL</Text>
      </View>
      <Cut fill={N[3]} style={{ width: big ? 96 : 86, alignItems: 'center', justifyContent: 'center', paddingRight: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
          <Icon name="flame" size={16} color={C.score} />
          <Rolling value={streak} size={big ? 40 : 34} color={C.text} />
        </View>
        <Text style={[styles.bugLabel, { color: C.text2 }]}>DIAS</Text>
      </Cut>
    </View>
  );
}

/* ---------- Lower-third: o próximo passo ---------- */

export function LowerThird({ title, meta, progress, onPress, label }: { title: string; meta: string; progress?: number; onPress?: () => void; label: string }) {
  return (
    <Press onPress={onPress} feedback="press" accessibilityRole="button" accessibilityLabel={`${label}: ${title}`} style={{ marginHorizontal: PAD, flexDirection: 'row', backgroundColor: C.surface, minHeight: 112 }}>
      <View style={{ width: 60, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="play" size={26} color={C.onScore} />
      </View>
      <View style={{ flex: 1, padding: S.lg, justifyContent: 'center' }}>
        <T v="d3">{title}</T>
        <T v="foot" tone={2} style={{ marginTop: 6 }}>{meta}</T>
        {progress !== undefined && (
          <View style={{ marginTop: S.md }}>
            <Bar value={progress} height={3} />
          </View>
        )}
      </View>
    </Press>
  );
}

/* ---------- Sala como cartão de partida ---------- */

export function RoomRow({ room, joined, onPress, index = 0 }: { room: Room; joined: boolean; onPress: () => void; index?: number }) {
  const full = room.filled >= room.cap;
  const segs = Math.min(room.cap, 16);
  const filledSegs = Math.round((room.filled / room.cap) * segs);
  return (
    // Entra em cascata, sai rápido e as vizinhas deslizam para o lugar quando o filtro muda.
    <Animated.View entering={FadeIn.delay(Math.min(index, 4) * 30).duration(220).easing(ease)} exiting={FadeOut.duration(120)} layout={LinearTransition.duration(220).easing(ease)}>
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={`${room.title}, ${room.when}, ${room.filled} de ${room.cap} vagas`} style={styles.room}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
        <View style={[styles.modeTag, { backgroundColor: tint(MODE_HUE[room.mode] ?? C.text, 0.16) }]}>
          <T v="d3" style={{ fontSize: 24, color: MODE_HUE[room.mode] ?? C.text }}>{MODE_TAG[room.mode]}</T>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <T v="title" numberOfLines={1}>{room.title}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, flexWrap: 'wrap' }}>
            {room.state === 'ao vivo' ? <LiveTag label="Agora" /> : <T v="foot" tone={2}>{room.when}</T>}
            {room.privacy === 'Só convidados' && <Icon name="lock" size={12} color={C.text3} />}
            {room.group && <T v="foot" tone={3} numberOfLines={1}>{room.group}</T>}
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
            <Rolling value={room.filled} size={26} color={full ? C.text3 : C.text} family={F.display} />
            <Text style={{ fontFamily: F.display, fontSize: 18, lineHeight: 22, color: C.text3 }}>/{room.cap}</Text>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 3, marginTop: S.md }}>
        {Array.from({ length: segs }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 3, backgroundColor: i < filledSegs ? (joined ? C.score : C.text2) : N[4] }} />
        ))}
      </View>
      {(joined || full || room.mine) && (
        <View style={{ flexDirection: 'row', gap: S.sm, marginTop: S.md }}>
          {room.mine && <Stamp kind="check-in" />}
          {joined && !room.mine && <Stamp kind="inscrito" />}
          {full && !joined && <Stamp kind="cheio" />}
        </View>
      )}
    </Press>
    </Animated.View>
  );
}

/* ---------- Diagramas das aulas ---------- */

export function Diagram({ kind, height = 200 }: { kind: DiagramKind; height?: number }) {
  const ink = N[7];
  const dim = N[4];
  const hot = C.score;
  return (
    <View style={{ height, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width="100%" height="100%" viewBox="0 0 320 200">
        {Array.from({ length: 9 }, (_, i) => (
          <Line key={`g${i}`} x1={i * 40} y1={0} x2={i * 40} y2={200} stroke={N[3]} strokeWidth={1} />
        ))}
        {kind === 'edit' &&
          [0, 1, 2].flatMap((r) =>
            [0, 1, 2].map((c) => {
              const on = (r === 1 && c === 1) || (r === 0 && c === 1);
              return <Rect key={`${r}${c}`} x={100 + c * 42} y={36 + r * 42} width={38} height={38} fill={on ? hot : 'none'} stroke={on ? hot : ink} strokeWidth={2} />;
            }),
          )}
        {kind === 'wall' && (
          <>
            <Rect x={100} y={40} width={120} height={120} fill="none" stroke={ink} strokeWidth={2} />
            <Line x1={100} y1={100} x2={220} y2={100} stroke={dim} strokeWidth={2} />
            <Line x1={160} y1={40} x2={160} y2={160} stroke={dim} strokeWidth={2} />
            <Rect x={100} y={40} width={120} height={120} fill={hot} opacity={0.12} />
          </>
        )}
        {kind === 'ramp' && (
          <>
            <Line x1={40} y1={170} x2={280} y2={170} stroke={dim} strokeWidth={2} />
            <Polygon points="70,170 150,170 150,110" fill="none" stroke={ink} strokeWidth={2} />
            <Polygon points="150,110 230,110 230,50" fill="none" stroke={hot} strokeWidth={3} />
            <Line x1={150} y1={110} x2={150} y2={50} stroke={ink} strokeWidth={2} />
            <Line x1={230} y1={110} x2={230} y2={170} stroke={dim} strokeWidth={2} strokeDasharray="4 6" />
          </>
        )}
        {kind === 'cone' && (
          <>
            <Polygon points="160,40 240,160 80,160" fill="none" stroke={ink} strokeWidth={2} />
            <Polygon points="160,40 200,160 120,160" fill={hot} opacity={0.18} />
            <Line x1={160} y1={40} x2={160} y2={160} stroke={hot} strokeWidth={3} />
          </>
        )}
        {kind === 'zone' && (
          <>
            <Circle cx={160} cy={100} r={84} fill="none" stroke={dim} strokeWidth={2} />
            <Circle cx={190} cy={92} r={44} fill="none" stroke={ink} strokeWidth={2} />
            <Path d="M 96 150 Q 120 130 150 132 T 176 112" fill="none" stroke={hot} strokeWidth={3} />
            <Circle cx={96} cy={150} r={6} fill={hot} />
          </>
        )}
        {kind === 'squad' &&
          [[100, 60], [220, 60], [100, 150], [220, 150]].map(([x, y], i) => (
            <Line key={`l${i}`} x1={160} y1={105} x2={x} y2={y} stroke={i === 0 ? hot : dim} strokeWidth={2} />
          ))}
        {kind === 'squad' &&
          [[100, 60], [220, 60], [100, 150], [220, 150]].map(([x, y], i) => (
            <Circle key={`c${i}`} cx={x} cy={y} r={12} fill={i === 0 ? hot : ink} />
          ))}
        {kind === 'drop' && (
          <>
            <Path d="M 40 30 Q 200 30 230 160" fill="none" stroke={ink} strokeWidth={2} strokeDasharray="5 7" />
            <Line x1={218} y1={160} x2={242} y2={160} stroke={hot} strokeWidth={3} />
            <Line x1={230} y1={148} x2={230} y2={172} stroke={hot} strokeWidth={3} />
          </>
        )}
        {kind === 'mats' &&
          [0, 1, 2].map((i) => (
            <Rect key={`m${i}`} x={80} y={50 + i * 36} width={[160, 110, 70][i]} height={24} fill={i === 0 ? hot : [ink, dim][i - 1]} />
          ))}
      </Svg>
    </View>
  );
}

/* ---------- Chave eliminatória ---------- */

type Match = readonly [string, string, number | null, number | null];

export function Bracket({ rounds }: { rounds: readonly (readonly Match[])[] }) {
  const BOX_W = 150;
  const BOX_H = 60;
  const GAP_X = 28;
  const H = rounds[0].length * 80;
  const cy = (r: number, i: number) => (H / rounds[r].length) * (i + 0.5);
  const W = rounds.length * BOX_W + (rounds.length - 1) * GAP_X;
  const names = ['Quartas', 'Semifinal', 'Final'];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PAD }}>
      <View>
        <View style={{ flexDirection: 'row', gap: GAP_X, marginBottom: S.sm }}>
          {rounds.map((_, r) => (
            <T key={r} v="label" tone={3} style={{ width: BOX_W }}>{names[r]}</T>
          ))}
        </View>
        <View style={{ width: W, height: H }}>
          <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
            {rounds.slice(0, -1).flatMap((round, r) =>
              round.map((_, i) => {
                const x1 = r * (BOX_W + GAP_X) + BOX_W;
                const x2 = x1 + GAP_X;
                const y1 = cy(r, i);
                const y2 = cy(r + 1, Math.floor(i / 2));
                return <Path key={`${r}-${i}`} d={`M ${x1} ${y1} H ${x1 + GAP_X / 2} V ${y2} H ${x2}`} stroke={N[4]} strokeWidth={1} fill="none" />;
              }),
            )}
          </Svg>
          {rounds.map((round, r) =>
            round.map(([a, b, sa, sb], i) => {
              const decided = sa !== null && sb !== null;
              return (
                <View key={`${r}${i}`} style={[styles.match, { left: r * (BOX_W + GAP_X), top: cy(r, i) - BOX_H / 2, width: BOX_W, height: BOX_H }]}>
                  {[
                    [a, sa],
                    [b, sb],
                  ].map(([n, sc], k) => {
                    const win = decided && (k === 0 ? sa! > sb! : sb! > sa!);
                    return (
                      <View key={k} style={styles.matchRow}>
                        <T v="foot" tone={!decided ? 2 : win ? 1 : 3} numberOfLines={1} style={{ flex: 1, fontWeight: win ? '700' : '400' }}>{String(n)}</T>
                        <T v="foot" tone={win ? 'score' : 3} style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>{sc ?? '–'}</T>
                      </View>
                    );
                  })}
                </View>
              );
            }),
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bugLabel: { fontFamily: F.label, fontSize: 11, letterSpacing: 1, color: C.onScore, marginTop: 2 },
  room: { marginHorizontal: PAD, paddingVertical: S.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: N[4] },
  modeTag: { width: 52, height: 52, backgroundColor: C.raised, borderRadius: R.sm, alignItems: 'center', justifyContent: 'center' },
  match: { position: 'absolute', backgroundColor: C.surface, borderRadius: R.sm, paddingHorizontal: 10, justifyContent: 'center', gap: 4 },
  matchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});

/* ---------- Capa de perfil: a cor do avatar escorrendo para o grafite, com as faixas da transmissão ---------- */

export function Cover({ color, height }: { color: string; height: number }) {
  const { width } = useWindowDimensions();
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={`cover-${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity={0.55} />
          <Stop offset="1" stopColor={C.bg} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Rect width={width} height={height} fill={`url(#cover-${color.slice(1)})`} />
      {[0, 1, 2].map((i) => (
        <Polygon key={i} points={`${width * 0.55 + i * 46},0 ${width * 0.55 + i * 46 + 26},0 ${width * 0.3 + i * 46 + 26},${height} ${width * 0.3 + i * 46},${height}`} fill="#fff" opacity={0.05} />
      ))}
    </Svg>
  );
}

/* ---------- Conversa: avatar do jogador ou selo do grupo ---------- */

export function ThreadAvatar({ id, size = 52 }: { id: string; size?: number }) {
  const m = threadMeta(id);
  if (m.group)
    return (
      <View style={{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: tint(m.group.hue, 0.18), alignItems: 'center', justifyContent: 'center' }}>
        <T v="d4" style={{ color: m.group.hue, fontSize: size * 0.36, lineHeight: size * 0.4 }}>
          {m.group.tag}
        </T>
      </View>
    );
  return (
    <View>
      <Avatar id={m.avatar!} size={size} />
      {m.online && <View style={{ position: 'absolute', right: 0, bottom: 0, backgroundColor: AREA.community, borderWidth: 2.5, borderColor: C.bg, width: size * 0.28, height: size * 0.28, borderRadius: size * 0.14 }} />}
    </View>
  );
}

