import * as Haptics from 'expo-haptics';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, {
  Easing,
  FadeIn,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { C, EASE_OUT, F, N, PAD, R, S, SPRING_SOFT, TAB_BAR, safeTop, tint } from './theme';

export const ease = Easing.bezier(...EASE_OUT);

// Haptics: só onde existe hardware; na web não faz nada.
const native = Platform.OS !== 'web';
// Preferência de vibração, ligada pela tela de configurações.
export const prefs = { haptics: true };
const buzz = () => native && prefs.haptics;
export const haptic = {
  tap: () => buzz() && Haptics.selectionAsync(),
  press: () => buzz() && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  success: () => buzz() && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  warn: () => buzz() && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
};

/* ---------- Texto ---------- */

const variants = {
  d1: { fontFamily: F.displayBlack, fontSize: 44, lineHeight: 42 },
  d2: { fontFamily: F.display, fontSize: 34, lineHeight: 33 },
  d3: { fontFamily: F.display, fontSize: 26, lineHeight: 26 },
  d4: { fontFamily: F.display, fontSize: 20, lineHeight: 21 },
  title: { fontFamily: F.body, fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontFamily: F.body, fontSize: 17, lineHeight: 24 },
  callout: { fontFamily: F.body, fontSize: 15, lineHeight: 21 },
  foot: { fontFamily: F.body, fontSize: 13, lineHeight: 18 },
  cap: { fontFamily: F.body, fontSize: 12, lineHeight: 16 },
  label: { fontFamily: F.label, fontSize: 13, lineHeight: 16, letterSpacing: 0.8, textTransform: 'uppercase' },
} as const;
type Variant = keyof typeof variants;
const tones = { 1: C.text, 2: C.text2, 3: C.text3, score: C.score, live: C.live, on: C.onScore, white: '#FFFFFF' };

export function T({
  v = 'body',
  tone = 1,
  style,
  ...rest
}: TextProps & { v?: Variant; tone?: keyof typeof tones }) {
  const display = v.startsWith('d');
  return (
    <Text
      {...rest}
      maxFontSizeMultiplier={display ? 1.3 : 2}
      style={[
        variants[v],
        { color: tones[tone] },
        display && { textTransform: 'uppercase', includeFontPadding: false },
        style,
      ]}
    />
  );
}

/* ---------- Ícones (SF Symbols no iOS, Material Symbols no Android e na web) ---------- */

const ICONS = {
  home: ['house', 'home'],
  homeOn: ['house.fill', 'home'],
  learn: ['graduationcap', 'school'],
  learnOn: ['graduationcap.fill', 'school'],
  compete: ['trophy', 'emoji_events'],
  competeOn: ['trophy.fill', 'emoji_events'],
  community: ['person.2', 'groups'],
  communityOn: ['person.2.fill', 'groups'],
  profile: ['person.crop.circle', 'person'],
  profileOn: ['person.crop.circle.fill', 'person'],
  play: ['play.fill', 'play_arrow'],
  plus: ['plus', 'add'],
  minus: ['minus', 'remove'],
  edit: ['pencil', 'edit'],
  chevron: ['chevron.right', 'chevron_right'],
  back: ['chevron.left', 'arrow_back'],
  image: ['photo', 'image'],
  tag: ['number', 'tag'],
  close: ['xmark', 'close'],
  check: ['checkmark', 'check'],
  lock: ['lock.fill', 'lock'],
  globe: ['globe', 'public'],
  heart: ['heart', 'favorite'],
  heartOn: ['heart.fill', 'favorite'],
  chat: ['bubble.left', 'chat_bubble'],
  share: ['square.and.arrow.up', 'share'],
  send: ['arrow.up', 'send'],
  flame: ['flame.fill', 'local_fire_department'],
  bolt: ['bolt.fill', 'bolt'],
  flag: ['flag', 'flag'],
  rank: ['chart.bar', 'leaderboard'],
  medal: ['medal', 'workspace_premium'],
  search: ['magnifyingglass', 'search'],
  bell: ['bell', 'notifications'],
  versus: ['figure.fencing', 'swords'],
  controller: ['gamecontroller', 'sports_esports'],
  gear: ['gearshape', 'settings'],
  attach: ['paperclip', 'attach_file'],
  reply: ['arrowshape.turn.up.left', 'reply'],
  more: ['ellipsis', 'more_horiz'],
  read: ['checkmark.circle.fill', 'done_all'],
  gift: ['gift', 'redeem'],
  crown: ['crown', 'diamond'],
  pin: ['pin.fill', 'push_pin'],
  mute: ['bell.slash', 'notifications_off'],
  phone: ['phone', 'call'],
  smile: ['face.smiling', 'mood'],
  shield: ['lock.shield', 'shield'],
  info: ['info.circle', 'info'],
  mail: ['envelope', 'mail'],
  at: ['at', 'alternate_email'],
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, color = C.text }: { name: IconName; size?: number; color?: string }) {
  const [ios, md] = ICONS[name];
  return <SymbolView name={{ ios, android: md, web: md } as never} size={size} tintColor={color} />;
}

/* ---------- Pressionar ---------- */

export function Press({
  children,
  style,
  onPress,
  onPressIn,
  onPressOut,
  feedback = 'tap',
  scaleTo = 0.96,
  highlight = true,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  feedback?: keyof typeof haptic | 'none';
  scaleTo?: number;
  highlight?: boolean;
}) {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const shade = useAnimatedStyle(() => ({ opacity: glow.value }));
  // O Pressable leva o encaixe no layout (flex, largura, margens); o miolo animado leva a aparência.
  const { flex, flexGrow, flexShrink, flexBasis, alignSelf, width, margin, marginTop, marginBottom, marginLeft, marginRight, marginHorizontal, marginVertical, ...look } =
    StyleSheet.flatten(style) ?? {};
  const outer = { flex, flexGrow, flexShrink, flexBasis, alignSelf, width, margin, marginTop, marginBottom, marginLeft, marginRight, marginHorizontal, marginVertical };
  return (
    <Pressable
      {...rest}
      style={outer}
      // Afunda na hora do toque e volta numa mola com um pingo de sobra: o botão responde ao dedo.
      onPressIn={(e) => {
        scale.set(withSpring(scaleTo, { damping: 22, stiffness: 520 }));
        glow.set(withTiming(1, { duration: 70 }));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(withSpring(1, SPRING_SOFT));
        glow.set(withTiming(0, { duration: 260, easing: ease }));
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (feedback !== 'none') haptic[feedback]();
        onPress?.(e);
      }}
      hitSlop={8}>
      <Animated.View style={[look, width !== undefined && { width: '100%' }, anim]}>
        {children}
        {highlight && (
          <Animated.View style={[StyleSheet.absoluteFill, { pointerEvents: 'none', borderRadius: look.borderRadius, backgroundColor: 'rgba(255,255,255,0.08)' }, shade]} />
        )}
      </Animated.View>
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  icon,
  disabled,
  style,
}: {
  label: string;
  onPress?: () => void;
  kind?: 'primary' | 'secondary' | 'quiet' | 'live';
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = { primary: C.score, secondary: C.raised, quiet: 'transparent', live: C.live }[kind];
  const o = useSharedValue(disabled ? 0.4 : 1);
  useEffect(() => {
    o.set(withTiming(disabled ? 0.4 : 1, { duration: 220, easing: ease }));
  }, [disabled, o]);
  const fade = useAnimatedStyle(() => ({ opacity: o.value }));
  const fg = { primary: C.onScore, secondary: C.text, quiet: C.text, live: C.onLive }[kind];
  return (
    <Press
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      feedback={kind === 'primary' ? 'press' : 'tap'}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[
        styles.button,
        { backgroundColor: bg },
        kind === 'quiet' && { borderWidth: 1, borderColor: C.line },
        style,
      ]}>
      <Animated.View style={[styles.buttonInner, fade]}>
        {icon && <Icon name={icon} size={18} color={fg} />}
        <Text maxFontSizeMultiplier={1.4} style={[styles.buttonLabel, { color: fg }]}>
          {label}
        </Text>
      </Animated.View>
    </Press>
  );
}

/* ---------- Pulo: um toque de vida quando algo muda de estado (curtir, entrar) ---------- */

export function Pop({ on, children }: { on: boolean; children: ReactNode }) {
  const reduce = useReducedMotion();
  const sc = useSharedValue(1);
  const prev = useRef(on);
  useEffect(() => {
    if (prev.current === on) return;
    prev.current = on;
    if (reduce || !on) return;
    sc.set(withTiming(1.32, { duration: 110, easing: ease }, () => sc.set(withSpring(1, { damping: 10, stiffness: 300 }))));
  }, [on, reduce, sc]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  return <Animated.View style={anim}>{children}</Animated.View>;
}

/* ---------- Placar: dígitos que rolam ---------- */

function Digit({ d, size, color, family }: { d: number; size: number; color: string; family: string }) {
  const reduce = useReducedMotion();
  const h = size;
  const y = useSharedValue(-d * h);
  useEffect(() => {
    y.value = reduce ? -d * h : withTiming(-d * h, { duration: 520, easing: ease });
  }, [d, h, reduce, y]);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <View style={{ height: h, overflow: 'hidden' }}>
      <Animated.View style={anim}>
        {Array.from({ length: 10 }, (_, i) => (
          <Text
            key={i}
            allowFontScaling={false}
            style={{ fontFamily: family, fontSize: size, lineHeight: h, height: h, color, textAlign: 'center', includeFontPadding: false }}>
            {i}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

export function Rolling({
  value,
  size = 34,
  color = C.text,
  family = F.displayBlack,
  format = (n: number) => n.toLocaleString('pt-BR'),
}: {
  value: number;
  size?: number;
  color?: string;
  family?: string;
  format?: (n: number) => string;
}) {
  const chars = format(value).split('');
  return (
    <View style={{ flexDirection: 'row' }} accessible accessibilityLabel={format(value)}>
      {chars.map((ch, i) =>
        /\d/.test(ch) ? (
          <Digit key={`${chars.length}-${i}`} d={Number(ch)} size={size} color={color} family={family} />
        ) : (
          <Text
            key={`${chars.length}-${i}`}
            allowFontScaling={false}
            style={{ fontFamily: family, fontSize: size, lineHeight: size, height: size, color, includeFontPadding: false }}>
            {ch}
          </Text>
        ),
      )}
    </View>
  );
}

/* ---------- Barra de progresso ---------- */

export function Bar({ value, height = 6, color = C.score, track = N[4] }: { value: number; height?: number; color?: string; track?: string }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(value);
  useEffect(() => {
    p.value = reduce ? value : withTiming(value, { duration: 700, easing: ease });
  }, [value, reduce, p]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scaleX: Math.max(0.001, Math.min(1, p.value)) }] }));
  return (
    <View style={{ height, backgroundColor: track, overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}>
      <Animated.View style={[{ height, backgroundColor: color, transformOrigin: 'left' }, anim]} />
    </View>
  );
}

/* ---------- Estados ---------- */

export function LiveTag({ label = 'Ao vivo' }: { label?: string }) {
  return (
    <View style={styles.live}>
      <View style={styles.liveDot} />
      <Text maxFontSizeMultiplier={1.3} style={styles.liveText}>{label.toUpperCase()}</Text>
    </View>
  );
}

const STAMP = {
  inscrito: { c: C.score, label: 'Inscrito' },
  'check-in': { c: C.text, label: 'Check-in feito' },
  concluída: { c: C.text2, label: 'Concluída' },
  cancelada: { c: C.text3, label: 'Cancelada' },
  'só convidados': { c: C.text2, label: 'Só convidados' },
  cheio: { c: C.text3, label: 'Lotada' },
} as const;
export function Stamp({ kind }: { kind: keyof typeof STAMP }) {
  const s = STAMP[kind];
  return (
    <View style={[styles.stamp, { borderColor: s.c }]}>
      <Text
        maxFontSizeMultiplier={1.3}
        style={[styles.stampText, { color: s.c }, kind === 'cancelada' && { textDecorationLine: 'line-through' }]}>
        {s.label.toUpperCase()}
      </Text>
    </View>
  );
}

/* ---------- Escolhas ---------- */

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const p = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    p.set(withTiming(on ? 1 : 0, { duration: 220, easing: ease }));
  }, [on, p]);
  const fill = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(p.value, [0, 1], [C.raised, C.text]) }));
  const ink = useAnimatedStyle(() => ({ color: interpolateColor(p.value, [0, 1], [C.text2, C.onScore]) }));
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={styles.chip}>
      <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: R.sm, pointerEvents: 'none' }, fill]} />
      <Animated.Text maxFontSizeMultiplier={1.4} style={[styles.chipText, ink]}>
        {label}
      </Animated.Text>
    </Press>
  );
}

export function Chips({ items, value, onChange }: { items: readonly string[]; value: string; onChange: (v: string) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PAD, gap: S.sm }}>
      {items.map((m) => (
        <Chip key={m} label={m} on={m === value} onPress={() => onChange(m)} />
      ))}
    </ScrollView>
  );
}

export function Segmented<V extends string>({ items, value, onChange }: { items: readonly V[]; value: V; onChange: (v: V) => void }) {
  const reduce = useReducedMotion();
  const idx = Math.max(0, items.indexOf(value));
  // A pílula anda em larguras inteiras (translate em %), então não depende de medir nada.
  const x = useSharedValue(idx);
  useEffect(() => {
    x.set(reduce ? idx : withTiming(idx, { duration: 240, easing: ease }));
  }, [idx, reduce, x]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: `${x.value * 100}%` }] }));
  return (
    <View style={styles.seg} accessibilityRole="tablist">
      <View style={styles.segTrack}>
        <Animated.View style={[styles.segPill, { width: `${100 / items.length}%` }, pill]} />
      </View>
      {items.map((it) => {
        const on = it === value;
        return (
          <Pressable
            key={it}
            onPress={() => {
              if (!on) haptic.tap();
              onChange(it);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={styles.segItem}>
            <SegLabel on={on}>{it}</SegLabel>
          </Pressable>
        );
      })}
    </View>
  );
}

function SegLabel({ on, children }: { on: boolean; children: string }) {
  const p = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    p.set(withTiming(on ? 1 : 0, { duration: 200, easing: ease }));
  }, [on, p]);
  const ink = useAnimatedStyle(() => ({ color: interpolateColor(p.value, [0, 1], [C.text3, C.text]) }));
  return (
    <Animated.Text maxFontSizeMultiplier={1.4} style={[styles.segText, ink]}>
      {children}
    </Animated.Text>
  );
}

/* ---------- Estrutura de tela ---------- */

// Cada vez que a tela ganha foco, o conteúdo sobe 10px e aparece: troca de aba sem corte seco.
function useArrive() {
  const reduce = useReducedMotion();
  const o = useSharedValue(1);
  const y = useSharedValue(0);
  useFocusEffect(
    useCallback(() => {
      if (reduce) return;
      o.set(0);
      y.set(10);
      o.set(withTiming(1, { duration: 320, easing: ease }));
      y.set(withSpring(0, { damping: 24, stiffness: 220 }));
    }, [reduce, o, y]),
  );
  return useAnimatedStyle(() => ({ opacity: o.value, transform: [{ translateY: y.value }] }));
}

export function Screen({
  title,
  right,
  icon,
  accent,
  children,
  scroll = true,
}: {
  title?: string;
  right?: ReactNode;
  /** Cor e ícone da área: um brilho suave no topo e o ícone ao lado do título dizem onde você está. */
  icon?: IconName;
  accent?: string;
  children: ReactNode;
  scroll?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const arrive = useArrive();
  const glow = accent ? (
    <Svg width="100%" height={insets.top + 240} style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      <Defs>
        <LinearGradient id={`glow-${title}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={accent} stopOpacity={0.22} />
          <Stop offset="1" stopColor={accent} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#glow-${title})`} />
    </Svg>
  ) : null;
  const head = title ? (
    <View style={styles.screenHead}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md, flexShrink: 1 }}>
        {icon && accent && (
          <View style={[styles.screenIcon, { backgroundColor: tint(accent, 0.18) }]}>
            <Icon name={icon} size={22} color={accent} />
          </View>
        )}
        <T v="d1" accessibilityRole="header">{title}</T>
      </View>
      {right}
    </View>
  ) : null;
  if (!scroll)
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: safeTop(insets.top) + S.lg }}>
        {glow}
        <Animated.View style={[{ flex: 1 }, arrive]}>
          {head}
          {children}
        </Animated.View>
      </View>
    );
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingTop: safeTop(insets.top) + S.lg, paddingBottom: Math.max(insets.bottom, 10) + TAB_BAR + 48 }}
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}>
      {glow}
      <Animated.View style={arrive}>
        {head}
        {children}
      </Animated.View>
    </ScrollView>
  );
}

export function Section({ title, action, onAction, children, style, icon, color = C.text2 }: { title: string; action?: string; onAction?: () => void; children?: ReactNode; style?: StyleProp<ViewStyle>; icon?: IconName; color?: string }) {
  return (
    <Animated.View entering={FadeIn.duration(260).easing(ease)} style={[{ marginTop: S.xxxl }, style]}>
      <View style={styles.sectionHead}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, flexShrink: 1 }}>
          {icon && (
            <View style={[styles.sectionIcon, { backgroundColor: tint(color) }]}>
              <Icon name={icon} size={16} color={color} />
            </View>
          )}
          <T v="d3" accessibilityRole="header">{title}</T>
        </View>
        {action &&
          (onAction ? (
            <Pressable onPress={onAction} hitSlop={12} accessibilityRole="link">
              <T v="callout" tone={2}>{action}</T>
            </Pressable>
          ) : (
            <T v="foot" tone={3}>{action}</T>
          ))}
      </View>
      {children}
    </Animated.View>
  );
}

export function Demo({ children = 'Jogadores, salas e resultados desta tela são de demonstração.' }: { children?: string }) {
  return (
    <T v="cap" tone={3} style={{ paddingHorizontal: PAD, marginTop: S.xxxl, textAlign: 'center' }}>
      {children}
    </T>
  );
}

export const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    paddingHorizontal: S.xl,
    borderRadius: R.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: S.sm,
  },
  buttonInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: S.sm },
  buttonLabel: { fontFamily: F.display, fontSize: 19, letterSpacing: 0.3, textTransform: 'uppercase', includeFontPadding: false },
  live: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.live, paddingHorizontal: 7, paddingVertical: 3 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  liveText: { fontFamily: F.label, fontSize: 12, letterSpacing: 0.8, color: C.onLive },
  stamp: { borderWidth: 1.5, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start' },
  stampText: { fontFamily: F.label, fontSize: 12, letterSpacing: 0.8 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: R.sm, justifyContent: 'center' },
  chipText: { fontFamily: F.body, fontSize: 15, fontWeight: '600', color: C.text2 },
  seg: { flexDirection: 'row', marginHorizontal: PAD, backgroundColor: C.surface, borderRadius: R.md, padding: 3 },
  segItem: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  segTrack: { pointerEvents: 'none', position: 'absolute', top: 3, bottom: 3, left: 3, right: 3 },
  segPill: { height: '100%', borderRadius: R.md - 2, backgroundColor: C.line },
  segText: { fontFamily: F.body, fontSize: 15, fontWeight: '600', color: C.text3 },
  screenIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  screenHead: { paddingHorizontal: PAD, paddingTop: S.md, paddingBottom: S.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionIcon: { width: 28, height: 28, borderRadius: R.sm, alignItems: 'center', justifyContent: 'center' },
  sectionHead: { paddingHorizontal: PAD, marginBottom: S.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
