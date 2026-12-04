import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Avatar } from './broadcast';
import { useStore } from './store';
import { AREA, C, PAD, S, safeBottom, safeTop, tint } from './theme';
import { Button, Icon, Press, T, ease, haptic, type IconName } from './ui';

type Slide = { key: string; color: string; icon: IconName; title: string; body: string; chips: string[] };

const SLIDES: Slide[] = [
  { key: 'aprender', color: AREA.learn, icon: 'learn', title: 'Aulas de 5 minutos', body: 'Trilhas do seu nível ensinam build, edição e endgame. Cada aula concluída dá XP.', chips: ['+250 XP', 'Edição rápida'] },
  { key: 'competir', color: AREA.compete, icon: 'versus', title: 'Salas e campeonatos', body: 'Entre numa sala, pegue o código e jogue no modo personalizado do Fortnite.', chips: ['Box Fight 2v2', 'VX-4821'] },
  { key: 'galera', color: AREA.community, icon: 'community', title: 'Ache sua dupla', body: 'Grupos, conversas e posts para combinar o próximo treino com quem joga como você.', chips: ['12 online', 'Build Masters'] },
  { key: 'nivel', color: C.score, icon: 'gift', title: 'Suba de nível, ganhe prêmios', body: 'Missões do dia e aulas dão XP. Cada nível libera molduras, avatares e VX.', chips: ['Nível 15', 'Moldura Placar'] },
];

// Ilustração do slide: o ícone grande com brilho e duas etiquetas do que você vai ver no app.
function Art({ s, size }: { s: Slide; size: number }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`tut-${s.key}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={s.color} stopOpacity={0.35} />
            <Stop offset="1" stopColor={s.color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#tut-${s.key})`} />
      </Svg>
      <View style={[styles.plate, { backgroundColor: tint(s.color, 0.18), borderColor: tint(s.color, 0.4) }]}>
        <Icon name={s.icon} size={56} color={s.color} />
      </View>
      <View style={[styles.chip, { top: size * 0.16, left: size * 0.02 }]}>
        <T v="foot" style={{ fontWeight: '700', color: s.color }}>
          {s.chips[0]}
        </T>
      </View>
      <View style={[styles.chip, { bottom: size * 0.16, right: size * 0.02 }]}>
        <T v="foot" style={{ fontWeight: '700' }}>
          {s.chips[1]}
        </T>
      </View>
    </View>
  );
}

export function Tutorial({ onDone, replay }: { onDone: () => void; replay?: boolean }) {
  const s = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const total = SLIDES.length + 1; // boas-vindas + tutorial
  const last = page === total - 1;
  const art = Math.min(width - PAD * 2, 300);

  const finish = () => {
    haptic.success();
    onDone();
  };
  const go = (i: number) => list.current?.scrollTo({ x: i * width, animated: true });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: safeTop(insets.top) + S.sm, paddingBottom: safeBottom(insets.bottom) + S.sm }}>
      <View style={styles.top}>
        <View style={styles.dots}>
          {Array.from({ length: total }, (_, i) => (
            <Animated.View key={i} layout={LinearTransition.duration(220).easing(ease)} style={[styles.dot, i === page && { width: 20, backgroundColor: C.score }]} />
          ))}
        </View>
        {!last && (
          <Press onPress={onDone} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: S.sm }}>
            <T v="callout" tone={2}>
              Pular
            </T>
          </Press>
        )}
      </View>

      <ScrollView
        ref={list}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        scrollEventThrottle={32}
        style={{ flex: 1 }}>
        {/* Boas-vindas */}
        <View style={[styles.page, { width }]}>
          <Animated.View entering={FadeIn.duration(400)} style={{ alignItems: 'center' }}>
            <View style={styles.avatarRing}>
              <Avatar id={s.avatar} size={120} />
            </View>
            <T v="d1" style={{ marginTop: S.xxl, textAlign: 'center' }}>
              Bem-vindo,{'\n'}
              <T v="d1" tone="score">
                {s.nick}!
              </T>
            </T>
            <T v="body" tone={2} style={{ marginTop: S.lg, textAlign: 'center', maxWidth: 320 }}>
              {replay ? 'Bora relembrar como o VANTYX funciona.' : 'Que bom ter você aqui. Em 30 segundos a gente mostra como o VANTYX funciona.'}
            </T>
          </Animated.View>
        </View>

        {SLIDES.map((sl) => (
          <View key={sl.key} style={[styles.page, { width }]}>
            <Art s={sl} size={art} />
            <T v="d2" style={{ marginTop: S.xl, textAlign: 'center' }}>
              {sl.title}
            </T>
            <T v="body" tone={2} style={{ marginTop: S.md, textAlign: 'center', maxWidth: 320 }}>
              {sl.body}
            </T>
          </View>
        ))}
      </ScrollView>

      <View style={{ paddingHorizontal: PAD, gap: S.sm }}>
        <Button label={last ? (replay ? 'Fechar' : 'Começar a jogar') : page === 0 ? 'Mostrar como funciona' : 'Próximo'} icon={last ? 'play' : undefined} onPress={() => (last ? finish() : go(page + 1))} />
        {!replay && (
          <T v="cap" tone={3} style={{ textAlign: 'center', marginTop: S.xs }}>
            Você pode rever isto depois em Configurações.
          </T>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: PAD, minHeight: 44 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.line },
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: PAD },
  avatarRing: { padding: 6, borderRadius: 72, borderWidth: 3, borderColor: C.score },
  plate: { width: 128, height: 128, borderRadius: 40, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  chip: { position: 'absolute', backgroundColor: C.surface, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: C.line },
});
