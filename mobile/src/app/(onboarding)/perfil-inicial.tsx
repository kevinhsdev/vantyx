import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AVATAR_BG, Avatar, Cover } from '@/broadcast';
import { LEVELS, type Level } from '@/data';
import { useStore } from '@/store';
import { AREA, C, F, N, PAD, R, S, safeTop, tint } from '@/theme';
import { Button, Icon, Press, T, ease, haptic, type IconName } from '@/ui';

const VALID = /^[A-Za-z0-9_.\-]{3,16}$/;
const LEVEL_LOOK: Record<Level, { icon: IconName; color: string }> = {
  Iniciante: { icon: 'play', color: AREA.community },
  Intermediário: { icon: 'bolt', color: AREA.learn },
  Avançado: { icon: 'flame', color: AREA.compete },
  Competitivo: { icon: 'compete', color: AREA.profile },
};

// Barra de passos: enche conforme cada parte fica pronta.
function Step({ on }: { on: boolean }) {
  const fill = useAnimatedStyle(() => ({ width: withTiming(on ? '100%' : '0%', { duration: 260, easing: ease }) }));
  return (
    <View style={styles.step}>
      <Animated.View style={[styles.stepFill, fill]} />
    </View>
  );
}

export default function PerfilInicial() {
  const insets = useSafeAreaInsets();
  const { set } = useStore();
  const [nick, setNick] = useState('');
  const [avatar, setAvatar] = useState(0);
  const [level, setLevel] = useState<Level | null>(null);
  const [touched, setTouched] = useState(false);
  const nickOk = VALID.test(nick);
  const error = touched && nick && !nickOk ? 'Use de 3 a 16 caracteres: letras, números, ponto, hífen ou _.' : null;

  const enter = () => {
    setTouched(true);
    if (!nickOk || !level) {
      haptic.warn();
      return;
    }
    haptic.success();
    set({ nick, level, avatar, avatarSet: true, onboarded: true });
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.top, { paddingTop: safeTop(insets.top) + S.sm }]}>
        <Press onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" style={styles.back}>
          <Icon name="back" size={20} />
        </Press>
        <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
          <Step on={nickOk} />
          <Step on={nickOk} />
          <Step on={!!level} />
        </View>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, S.lg) + S.lg, paddingHorizontal: PAD, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        {/* Prévia: como você vai aparecer para os outros */}
        <View style={styles.preview}>
          <Cover color={AVATAR_BG[avatar % AVATAR_BG.length]} height={120} />
          <Animated.View key={avatar} entering={FadeIn.duration(220)}>
            <Avatar id={avatar} size={76} ring={C.surface} />
          </Animated.View>
          <T v="d3" numberOfLines={1} style={{ marginTop: S.md }}>
            {nick || 'seu_nick'}
          </T>
          <View style={[styles.levelTag, level && { backgroundColor: tint(LEVEL_LOOK[level].color, 0.16) }]}>
            <T v="cap" style={{ fontWeight: '700', color: level ? LEVEL_LOOK[level].color : C.text3 }}>
              {level ?? 'Nível de jogo'}
            </T>
          </View>
        </View>

        <T v="d2" style={{ marginTop: S.xxl }} accessibilityRole="header">
          Como te chamam no jogo?
        </T>
        <View style={[styles.field, { borderColor: error ? C.live : nickOk ? C.score : 'transparent' }]}>
          <Icon name="at" size={18} color={C.text3} />
          <TextInput
            value={nick}
            onChangeText={setNick}
            onBlur={() => setTouched(true)}
            placeholder="Seu nickname"
            placeholderTextColor={C.text3}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={16}
            returnKeyType="done"
            selectionColor={C.score}
            accessibilityLabel="Nickname"
            style={styles.input}
          />
          {nickOk && <Icon name="check" size={18} color={C.score} />}
        </View>
        <T v="foot" tone={error ? 'live' : 3} style={{ marginTop: S.sm }}>
          {error ?? 'Aparece no seu perfil e nas salas. Dá para mudar depois.'}
        </T>

        <T v="title" style={{ marginTop: S.xxl }}>
          Escolha um avatar
        </T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -PAD, marginTop: S.md }} contentContainerStyle={{ paddingHorizontal: PAD, gap: S.md }}>
          {Array.from({ length: 10 }, (_, i) => (
            <Press key={i} onPress={() => setAvatar(i)} accessibilityRole="radio" accessibilityState={{ selected: avatar === i }} accessibilityLabel={`Avatar ${i + 1}`} highlight={false}>
              <View style={[styles.avatarPick, avatar === i && { borderColor: C.score }]}>
                <Avatar id={i} size={52} />
              </View>
            </Press>
          ))}
        </ScrollView>

        <T v="d2" style={{ marginTop: S.xxl }} accessibilityRole="header">
          Em que ponto você está?
        </T>
        <T v="foot" tone={3} style={{ marginTop: S.sm }}>
          É só o ponto de partida para sugerir aulas. Não vira ranking.
        </T>
        <View style={{ marginTop: S.lg, gap: S.sm }}>
          {LEVELS.map((l) => {
            const on = level === l.id;
            const look = LEVEL_LOOK[l.id];
            return (
              <Press
                key={l.id}
                onPress={() => setLevel(l.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                scaleTo={0.98}
                style={[styles.option, on && { borderColor: look.color, backgroundColor: tint(look.color, 0.08) }]}>
                <View style={[styles.optionIcon, { backgroundColor: tint(look.color, 0.16) }]}>
                  <Icon name={look.icon} size={20} color={look.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="title">{l.id}</T>
                  <T v="foot" tone={2}>
                    {l.hint}
                  </T>
                </View>
                <View style={[styles.radio, on && { borderColor: look.color, backgroundColor: look.color }]}>{on && <Icon name="check" size={12} color={C.onScore} />}</View>
              </Press>
            );
          })}
        </View>

        <Button label="Entrar no VANTYX" onPress={enter} disabled={!nickOk || !level} style={{ marginTop: S.xxl }} />
        <T v="cap" tone={3} style={{ textAlign: 'center', marginTop: S.md }}>
          Plataforma e região a gente pergunta depois, quando fizer diferença.
        </T>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: S.md, paddingHorizontal: PAD - 4, paddingBottom: S.md },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  step: { flex: 1, height: 4, borderRadius: 2, backgroundColor: N[4], overflow: 'hidden' },
  stepFill: { height: 4, borderRadius: 2, backgroundColor: C.score },
  preview: { marginTop: S.md, alignItems: 'center', paddingTop: 52, paddingBottom: S.xl, borderRadius: R.md + 8, backgroundColor: C.surface, overflow: 'hidden' },
  levelTag: { marginTop: S.sm, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: C.raised },
  field: { marginTop: S.lg, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: S.sm, backgroundColor: C.surface, borderRadius: R.md + 6, borderWidth: 1.5, paddingHorizontal: S.lg },
  input: { flex: 1, color: C.text, fontFamily: F.body, fontSize: 17, paddingVertical: 14, outlineStyle: 'none' } as never,
  avatarPick: { padding: 3, borderRadius: 32, borderWidth: 2, borderColor: 'transparent' },
  option: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: S.md, paddingHorizontal: S.lg, backgroundColor: C.surface, borderRadius: R.md + 6, borderWidth: 1.5, borderColor: 'transparent' },
  optionIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: N[5], alignItems: 'center', justifyContent: 'center' },
});
