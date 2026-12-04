import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { C, F, N, TAB_BAR } from './theme';
import { ease, haptic, Icon, type IconName } from './ui';

// Barra de abas da casa: o recorte desliza até a aba ativa e o ícone sobe para o círculo amarelo.
const TABS: { name: string; href: string; label: string; icon: IconName; on: IconName }[] = [
  { name: 'index', href: '/', label: 'Home', icon: 'home', on: 'homeOn' },
  { name: 'aprender', href: '/aprender', label: 'Aprender', icon: 'learn', on: 'learnOn' },
  { name: 'competitivo', href: '/competitivo', label: 'Competitivo', icon: 'compete', on: 'competeOn' },
  { name: 'comunidade', href: '/comunidade', label: 'Comunidade', icon: 'community', on: 'communityOn' },
  { name: 'perfil', href: '/perfil', label: 'Perfil', icon: 'profile', on: 'profileOn' },
];

const HEAD = 26; // espaço acima da barra para o círculo
const D = 52; // diâmetro do círculo
const CY = HEAD + 4; // centro do círculo
const ICON_Y = HEAD + 30; // centro do ícone em repouso
const MOVE = { damping: 22, stiffness: 190, mass: 0.9 }; // leve sobra, como um objeto com peso

function notch(w: number, h: number) {
  const c = w; // o recorte fica no meio de um caminho com 2x a largura da tela
  const t = HEAD;
  return `M0 ${t} H${c - 56} C${c - 34} ${t} ${c - 38} ${t + 36} ${c} ${t + 36} C${c + 38} ${t + 36} ${c + 34} ${t} ${c + 56} ${t} H${w * 2} V${h + 2} H0 Z`;
}

function TabButton({ active: isFocused, label, icon, on, onPress, isFocused: _f, ref: _ref, ...props }: TabTriggerSlotProps & { active: boolean; label: string; icon: IconName; on: IconName }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(isFocused ? 1 : 0);
  useEffect(() => {
    p.set(reduce ? (isFocused ? 1 : 0) : withSpring(isFocused ? 1 : 0, MOVE));
  }, [isFocused, reduce, p]);
  const lift = useAnimatedStyle(() => ({ transform: [{ translateY: -(ICON_Y - CY) * p.value }, { scale: 1 + 0.08 * p.value }] }));
  const off = useAnimatedStyle(() => ({ opacity: 1 - p.value }));
  const onS = useAnimatedStyle(() => ({ opacity: p.value }));
  const lab = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: (1 - p.value) * 6 }] }));
  return (
    <Pressable
      {...props}
      onPress={(e) => {
        if (!isFocused) haptic.tap();
        onPress?.(e);
      }}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      style={styles.item}>
      <Animated.View style={[styles.icon, lift]}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.center, off]}>
          <Icon name={icon} size={24} color={N[6]} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, styles.center, onS]}>
          <Icon name={on} size={24} color={C.onScore} />
        </Animated.View>
      </Animated.View>
      <Animated.View style={[styles.label, lab]}>
        <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.labelText}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

function useActive() {
  const path = usePathname();
  return Math.max(0, TABS.findIndex((t) => (t.href === '/' ? path === '/' : path.startsWith(t.href))));
}

function useBarHeight() {
  const insets = useSafeAreaInsets();
  return HEAD + TAB_BAR + Math.max(insets.bottom, 10);
}

// Fundo com o recorte e o círculo amarelo; os botões ficam por cima, na TabList.
function BarBackdrop() {
  const { width: w } = useWindowDimensions();
  const reduce = useReducedMotion();
  const idx = useActive();
  const h = useBarHeight();
  const center = (w / TABS.length) * (idx + 0.5);
  const x = useSharedValue(center);
  const pop = useSharedValue(1);
  useEffect(() => {
    if (reduce) x.set(center);
    else {
      x.set(withSpring(center, MOVE));
      // um aperto curto no círculo ao chegar, como uma peça encaixando
      pop.set(withTiming(0.9, { duration: 90, easing: ease }, () => pop.set(withSpring(1, { damping: 12, stiffness: 260 }))));
    }
  }, [center, reduce, x, pop]);
  const bg = useAnimatedStyle(() => ({ transform: [{ translateX: x.value - w }] }));
  const ball = useAnimatedStyle(() => ({ transform: [{ translateX: x.value - D / 2 }, { scale: pop.value }] }));
  return (
    <View style={[styles.bar, { height: h }]}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: w * 2, height: h }, bg]}>
        <Svg width={w * 2} height={h}>
          <Path d={notch(w, h)} fill={C.surface} stroke={N[3]} strokeWidth={1} />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.ball, ball]} />
    </View>
  );
}

function Trigger({ i, ...props }: TabTriggerSlotProps & { i: number }) {
  const t = TABS[i];
  return <TabButton {...props} active={useActive() === i} label={t.label} icon={t.icon} on={t.on} />;
}

export default function AppTabs() {
  const h = useBarHeight();
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      <BarBackdrop />
      <TabList asChild>
        <View style={StyleSheet.flatten([styles.row, { height: h }])}>
          {TABS.map((t, i) => (
            <TabTrigger key={t.name} name={t.name} href={t.href as never} asChild>
              <Trigger i={i} />
            </TabTrigger>
          ))}
        </View>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { pointerEvents: 'none', position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  row: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row' },
  item: { flex: 1, alignItems: 'center' },
  icon: { position: 'absolute', top: ICON_Y - 14, width: 28, height: 28 },
  center: { alignItems: 'center', justifyContent: 'center' },
  label: { position: 'absolute', top: HEAD + 42 },
  labelText: { fontFamily: F.label, fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase', color: C.score },
  ball: {
    pointerEvents: 'none',
    position: 'absolute',
    left: 0,
    top: CY - D / 2,
    width: D,
    height: D,
    borderRadius: D / 2,
    backgroundColor: C.score,
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
