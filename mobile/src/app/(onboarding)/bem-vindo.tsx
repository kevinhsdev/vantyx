import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

import { BrandMark, Logo } from '@/broadcast';
import { AREA, C, PAD, S, safeTop, tint } from '@/theme';
import { Icon, Press, T, ease, type IconName } from '@/ui';

const PILLARS: { icon: IconName; color: string; title: string; body: string }[] = [
  { icon: 'learn', color: AREA.learn, title: 'Aprenda', body: 'Aulas curtas de build, edição e endgame' },
  { icon: 'versus', color: AREA.compete, title: 'Jogue', body: 'Salas, scrims e campeonatos organizados' },
  { icon: 'community', color: AREA.community, title: 'Encontre sua galera', body: 'Duplas, grupos e conversas' },
];

// Fundo: brilho amarelo no canto e as faixas diagonais da transmissão.
function Backdrop() {
  const { width, height } = useWindowDimensions();
  return (
    <Svg width={width} height={height} style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      <Defs>
        <RadialGradient id="welcome-glow" cx="85%" cy="8%" r="70%">
          <Stop offset="0" stopColor={C.score} stopOpacity={0.22} />
          <Stop offset="1" stopColor={C.score} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={width} height={height} fill="url(#welcome-glow)" />
      {[0, 1, 2].map((i) => (
        <Polygon key={i} points={`${width * 0.62 + i * 40},0 ${width * 0.62 + i * 40 + 20},0 ${width * 0.3 + i * 40 + 20},${height * 0.42} ${width * 0.3 + i * 40},${height * 0.42}`} fill="#fff" opacity={0.03} />
      ))}
    </Svg>
  );
}

function AuthButton({ label, mark, bg, ink, border, onPress }: { label: string; mark: ReactNode; bg: string; ink: string; border?: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={label} feedback="press" style={[styles.auth, { backgroundColor: bg }, border && { borderWidth: 1, borderColor: border }]}>
      <View style={styles.authMark}>{mark}</View>
      <T v="title" style={{ color: ink, fontSize: 16 }}>
        {label}
      </T>
      <View style={styles.authMark} />
    </Press>
  );
}

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  // Título proporcional: 52 nos iPhones comuns, menor no SE (320pt) para não estourar.
  const big = Math.min(52, Math.floor((width - PAD * 2) / 5.6));
  const next = () => router.push('/perfil-inicial');
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Backdrop />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: safeTop(insets.top) + S.xxl, paddingBottom: Math.max(insets.bottom, S.lg) + S.sm, paddingHorizontal: PAD }}
        showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(500).easing(ease)} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
          <View style={styles.logoPlate}>
            <Logo width={30} color={C.onScore} />
          </View>
          <T v="d3" style={{ letterSpacing: 1 }}>
            VANTYX
          </T>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(460).easing(ease)} style={{ marginTop: S.xxxl }}>
          <T v="d1" style={{ fontSize: big, lineHeight: big * 0.96 }}>
            Seu próximo nível{'\n'}
            <T v="d1" tone="score" style={{ fontSize: big, lineHeight: big * 0.96 }}>
              começa aqui.
            </T>
          </T>
        </Animated.View>

        <View style={{ marginTop: S.xxl, gap: S.lg }}>
          {PILLARS.map((p, i) => (
            <Animated.View key={p.title} entering={FadeInDown.delay(220 + i * 70).duration(420).easing(ease)} style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
              <View style={[styles.pillar, { backgroundColor: tint(p.color, 0.16) }]}>
                <Icon name={p.icon} size={20} color={p.color} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="title">{p.title}</T>
                <T v="foot" tone={2}>
                  {p.body}
                </T>
              </View>
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={FadeInDown.delay(480).duration(420).easing(ease)} style={{ marginTop: 'auto', paddingTop: S.xl, gap: S.sm }}>
          <AuthButton label="Continuar com Apple" mark={<BrandMark brand="apple" />} bg="#FFFFFF" ink="#000000" onPress={next} />
          <AuthButton label="Continuar com Google" mark={<BrandMark brand="google" />} bg={C.surface} ink={C.text} border={C.line} onPress={next} />
          <AuthButton label="Continuar com Discord" mark={<BrandMark brand="discord" />} bg="#5865F2" ink="#FFFFFF" onPress={next} />
          <AuthButton label="Continuar com e-mail" mark={<Icon name="mail" size={20} color={C.text2} />} bg="transparent" ink={C.text2} onPress={next} />
          <T v="cap" tone={3} style={{ textAlign: 'center', marginTop: S.sm }}>
            Protótipo: nenhum login real é feito. O VANTYX não é afiliado à Epic Games e nunca pede sua senha da Epic.
          </T>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  logoPlate: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center' },
  pillar: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  auth: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 54, borderRadius: 27, paddingHorizontal: S.xl },
  authMark: { width: 22, alignItems: 'center' },
});
