import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MODES, type Mode } from '@/data';
import { useStore } from '@/store';
import { C, F, N, PAD, R, S, safeBottom } from '@/theme';
import { Button, Chips, Icon, Press, Rolling, Segmented, T } from '@/ui';

const WHEN = ['Agora', 'Hoje · 21:00', 'Hoje · 22:00', 'Amanhã · 20:00'] as const;
const LIMITS = { Free: { rooms: 1, players: 16 }, Pro: { rooms: 5, players: 32 }, Elite: { rooms: 20, players: 100 }, Org: { rooms: 20, players: 100 } };

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <View style={{ marginTop: S.xxl }}>
      <T v="title" style={{ paddingHorizontal: PAD, marginBottom: S.md }}>{label}</T>
      {children}
      {hint && <T v="foot" tone={3} style={{ paddingHorizontal: PAD, marginTop: S.sm }}>{hint}</T>}
    </View>
  );
}

export default function CriarSala() {
  const params = useLocalSearchParams<{ modo?: string }>();
  const s = useStore();
  const insets = useSafeAreaInsets();
  const limit = LIMITS[s.plan];
  const initialMode = (MODES as readonly string[]).includes(params.modo ?? '') ? (params.modo as Mode) : 'Box Fight';
  const [mode, setMode] = useState<Mode>(initialMode);
  const [title, setTitle] = useState('');
  const [when, setWhen] = useState<string>(WHEN[1]);
  const [cap, setCap] = useState(8);
  const [privacy, setPrivacy] = useState<'Pública' | 'Só convidados'>('Pública');
  const [rules, setRules] = useState('');
  const mine = s.rooms.filter((r) => r.mine).length;
  const blocked = mine >= limit.rooms;

  const create = () => {
    const id = s.createRoom({
      mode,
      title: title.trim() || `${mode} · treino`,
      when,
      cap,
      privacy,
      rules: rules.trim() || 'Respeito acima de tudo. Regras combinadas no chat da sala.',
    });
    router.replace(`/sala/${id}`);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" style={{ marginRight: 12, paddingLeft: Platform.OS === 'web' ? 16 : 0 }}>
              <T v="body" tone={2}>Cancelar</T>
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} keyboardShouldPersistTaps="handled">
        <Field label="Modalidade">
          <Chips items={MODES} value={mode} onChange={(m) => setMode(m as Mode)} />
        </Field>

        <Field label="Nome da sala">
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder={`${mode} · treino`}
            placeholderTextColor={C.text3}
            maxLength={40}
            selectionColor={C.score}
            style={styles.input}
          />
        </Field>

        <Field label="Quando">
          <Chips items={WHEN} value={when} onChange={setWhen} />
        </Field>

        <Field label="Jogadores" hint={`Seu plano ${s.plan} permite até ${limit.players} por sala.`}>
          <View style={styles.stepper}>
            <Press onPress={() => setCap((c) => Math.max(2, c - 2))} accessibilityRole="button" accessibilityLabel="Menos jogadores" style={[styles.stepBtn, cap <= 2 && { opacity: 0.35 }]}>
              <Icon name="minus" size={20} />
            </Press>
            <View style={{ flex: 1, alignItems: 'center' }} accessibilityLabel={`${cap} jogadores`}>
              <Rolling value={cap} size={40} />
            </View>
            <Press onPress={() => setCap((c) => Math.min(limit.players, c + 2))} accessibilityRole="button" accessibilityLabel="Mais jogadores" style={[styles.stepBtn, cap >= limit.players && { opacity: 0.35 }]}>
              <Icon name="plus" size={20} />
            </Press>
          </View>
        </Field>

        <Field label="Quem pode entrar" hint={privacy === 'Pública' ? 'Aparece para todo mundo em Competitivo.' : 'Só quem você convidar vê a sala e o código.'}>
          <Segmented items={['Pública', 'Só convidados'] as const} value={privacy} onChange={setPrivacy} />
        </Field>

        <Field label="Regras">
          <TextInput
            value={rules}
            onChangeText={setRules}
            placeholder="Ex.: melhor de 7 rounds, sem curativos depois do round 3."
            placeholderTextColor={C.text3}
            multiline
            maxLength={280}
            selectionColor={C.score}
            style={[styles.input, { minHeight: 104, paddingTop: S.md, textAlignVertical: 'top' }]}
          />
        </Field>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: safeBottom(insets.bottom) + S.sm }]}>
        {blocked ? (
          <>
            <T v="foot" tone={2} style={{ marginBottom: S.sm }}>
              Você já tem {mine} sala ativa. O plano {s.plan} permite {limit.rooms}.
            </T>
            <Button label="Ver planos" kind="secondary" onPress={() => router.push('/planos')} />
          </>
        ) : (
          <Button label="Criar sala" onPress={create} />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  input: { marginHorizontal: PAD, minHeight: 52, backgroundColor: C.raised, borderRadius: R.sm, paddingHorizontal: S.lg, color: C.text, fontFamily: F.body, fontSize: 17 },
  stepper: { marginHorizontal: PAD, flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderRadius: R.sm, padding: 4 },
  stepBtn: { width: 56, height: 56, borderRadius: R.sm, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: PAD, paddingTop: S.md, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: N[3] },
});
