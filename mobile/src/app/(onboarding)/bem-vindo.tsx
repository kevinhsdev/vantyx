import { router } from 'expo-router';
import { View } from 'react-native';
import Animated, { FadeInDown, FadeInLeft } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/broadcast';
import { C, PAD, S } from '@/theme';
import { Button, T, ease } from '@/ui';

const LINES = ['Seu próximo', 'nível começa', 'aqui.'];

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const next = () => router.push('/perfil-inicial');
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + S.xxxl, paddingBottom: insets.bottom + S.lg, paddingHorizontal: PAD }}>
      <Animated.View entering={FadeInDown.duration(500).easing(ease)}>
        <Logo width={72} />
      </Animated.View>

      <View style={{ marginTop: 56 }}>
        {LINES.map((line, i) => (
          <Animated.View key={line} entering={FadeInLeft.delay(120 + i * 70).duration(420).easing(ease)}>
            <T v="d1" style={{ fontSize: 60, lineHeight: 56 }} tone={i === 2 ? 'score' : 1}>
              {line}
            </T>
          </Animated.View>
        ))}
        <Animated.View entering={FadeInDown.delay(420).duration(420).easing(ease)}>
          <T v="body" tone={2} style={{ marginTop: S.xl, maxWidth: 320 }}>
            Aprenda uma habilidade, ache gente para treinar e jogue partidas organizadas. Tudo no mesmo lugar.
          </T>
        </Animated.View>
      </View>

      <Animated.View entering={FadeInDown.delay(520).duration(420).easing(ease)} style={{ marginTop: 'auto', gap: S.sm }}>
        <Button label="Continuar com Apple" onPress={next} style={{ backgroundColor: C.text }} />
        <Button label="Continuar com Google" kind="secondary" onPress={next} />
        <Button label="Continuar com Discord" kind="secondary" onPress={next} />
        <Button label="Usar e-mail" kind="quiet" onPress={next} />
        <T v="cap" tone={3} style={{ textAlign: 'center', marginTop: S.md }}>
          Protótipo: nenhum login real é feito. VANTYX não é afiliado à Epic Games e nunca pede sua senha da Epic.
        </T>
      </Animated.View>
    </View>
  );
}
