import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LEVELS, type Level } from '@/data';
import { useStore } from '@/store';
import { C, F, PAD, R, S } from '@/theme';
import { Button, Icon, Press, T, haptic } from '@/ui';

const VALID = /^[A-Za-z0-9_.\-]{3,16}$/;

export default function PerfilInicial() {
  const insets = useSafeAreaInsets();
  const { set } = useStore();
  const [nick, setNick] = useState('');
  const [level, setLevel] = useState<Level | null>(null);
  const [touched, setTouched] = useState(false);
  const nickOk = VALID.test(nick);
  const error = touched && !nickOk ? 'Use de 3 a 16 caracteres: letras, números, ponto, hífen ou _.' : null;

  const enter = () => {
    setTouched(true);
    if (!nickOk || !level) {
      haptic.warn();
      return;
    }
    haptic.success();
    set({ nick, level, onboarded: true });
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + S.lg, paddingBottom: insets.bottom + S.xl, paddingHorizontal: PAD, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <Press onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" style={{ width: 44, height: 44, justifyContent: 'center' }}>
          <T v="callout" tone={2}>Voltar</T>
        </Press>

        <T v="d2" style={{ marginTop: S.xl }} accessibilityRole="header">Como te chamam no jogo?</T>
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
          style={{
            marginTop: S.lg,
            minHeight: 56,
            backgroundColor: C.raised,
            borderRadius: R.sm,
            borderWidth: 1.5,
            borderColor: error ? C.live : nickOk ? C.score : 'transparent',
            paddingHorizontal: S.lg,
            color: C.text,
            fontFamily: F.body,
            fontSize: 17,
          }}
        />
        <T v="foot" tone={error ? 'live' : 3} style={{ marginTop: S.sm }}>
          {error ?? 'Aparece no seu perfil e nas salas. Dá para mudar depois.'}
        </T>

        <T v="d2" style={{ marginTop: S.xxxl }} accessibilityRole="header">Em que ponto você está?</T>
        <T v="foot" tone={3} style={{ marginTop: S.sm }}>
          É só o seu ponto de partida para sugerir aulas. Não vira ranking.
        </T>
        <View style={{ marginTop: S.lg, gap: S.sm }}>
          {LEVELS.map((l) => {
            const on = level === l.id;
            return (
              <Press
                key={l.id}
                onPress={() => setLevel(l.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                style={{
                  minHeight: 64,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: S.md,
                  paddingHorizontal: S.lg,
                  backgroundColor: on ? C.raised : C.surface,
                  borderRadius: R.sm,
                  borderWidth: 1.5,
                  borderColor: on ? C.score : 'transparent',
                }}>
                <View style={{ flex: 1 }}>
                  <T v="title">{l.id}</T>
                  <T v="foot" tone={2}>{l.hint}</T>
                </View>
                {on && <Icon name="check" size={20} color={C.score} />}
              </Press>
            );
          })}
        </View>

        <Button label="Entrar no VANTYX" onPress={enter} disabled={!nick || !level} style={{ marginTop: S.xxl }} />
        <T v="cap" tone={3} style={{ textAlign: 'center', marginTop: S.md }}>
          Avatar, plataforma e região a gente pergunta depois, quando fizer diferença.
        </T>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
