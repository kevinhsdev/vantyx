import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cut } from '@/broadcast';
import { levelOf, rewardAt } from '@/data';
import { useStore } from '@/store';
import { C, F, N, PAD, S, safeBottom, safeTop } from '@/theme';
import { Button, Rolling, T, ease, haptic } from '@/ui';

// O momento épico: subir de nível vira o replay de uma transmissão.
export default function Nivel() {
  const s = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduce = useReducedMotion();
  const level = s.pendingLevelUp ?? levelOf(s.xp);
  const [shown, setShown] = useState(level - 1);

  const scrim = useSharedValue(0);
  const band1 = useSharedValue(reduce ? 0 : -width);
  const band2 = useSharedValue(reduce ? 0 : -width);
  const rest = useSharedValue(0);

  useEffect(() => {
    scrim.value = withTiming(1, { duration: 220 });
    band1.value = withDelay(120, withTiming(0, { duration: reduce ? 1 : 360, easing: ease }));
    band2.value = withDelay(260, withTiming(0, { duration: reduce ? 1 : 360, easing: ease }));
    rest.value = withDelay(900, withTiming(1, { duration: 300 }));
    const t = setTimeout(() => {
      setShown(level);
      haptic.success();
    }, 520);
    return () => clearTimeout(t);
  }, [band1, band2, level, reduce, rest, scrim]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.value }));
  const b1 = useAnimatedStyle(() => ({ transform: [{ translateX: band1.value }], opacity: reduce ? scrim.value : 1 }));
  const b2 = useAnimatedStyle(() => ({ transform: [{ translateX: band2.value }], opacity: reduce ? scrim.value : 1 }));
  const restStyle = useAnimatedStyle(() => ({ opacity: rest.value }));

  const close = (to?: '/perfil') => {
    s.set({ pendingLevelUp: null });
    router.back();
    if (to) router.push(to);
  };

  return (
    <View style={{ flex: 1 }} accessibilityViewIsModal>
      <Animated.View style={[{ position: 'absolute', inset: 0, backgroundColor: 'rgba(11,12,15,0.96)' }, scrimStyle]} />
      <View style={{ flex: 1, justifyContent: 'center', paddingTop: safeTop(insets.top) }}>
        <Animated.View style={b1}>
          <Cut fill={C.score} cut={28} style={{ marginRight: 40, paddingLeft: PAD, paddingVertical: S.lg, flexDirection: 'row', alignItems: 'center', gap: S.lg }}>
            <Text style={{ fontFamily: F.displayBlack, fontSize: 30, color: C.onScore }}>NÍVEL</Text>
            <Rolling value={shown} size={120} color={C.onScore} />
          </Cut>
        </Animated.View>
        <Animated.View style={b2}>
          <Cut fill={C.text} cut={20} style={{ marginRight: 96, paddingLeft: PAD, paddingVertical: S.md }}>
            <T v="d3" tone="on">{s.nick} subiu de nível</T>
          </Cut>
        </Animated.View>
        <Animated.View style={[{ paddingHorizontal: PAD, marginTop: S.xxl }, restStyle]} accessibilityLiveRegion="polite">
          <T v="body" tone={2}>
            Seu nível de aprendizado agora é {level} e você desbloqueou <T v="body" style={{ color: C.score, fontWeight: '700' }}>{rewardAt(level).name}</T>.
          </T>
          <T v="foot" tone={3} style={{ marginTop: S.sm }}>
            Nível de aprendizado mede aulas e treino. Não é o seu ranking competitivo.
          </T>
        </Animated.View>
      </View>
      <Animated.View style={[{ paddingHorizontal: PAD, paddingBottom: safeBottom(insets.bottom) + S.md, gap: S.sm }, restStyle]}>
        <Button label="Continuar" onPress={() => close()} />
        <Button label="Ver meu perfil" kind="quiet" onPress={() => close('/perfil')} />
      </Animated.View>
      <View style={{ position: 'absolute', top: safeTop(insets.top) + S.md, left: PAD, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ width: 8, height: 8, backgroundColor: N[6] }} />
        <T v="label" tone={3}>Replay</T>
      </View>
    </View>
  );
}
