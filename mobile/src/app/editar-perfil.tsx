import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, AVATAR_COUNT, COVERS, Cover, coverColor } from '@/broadcast';
import { MODES, PLATFORMS, type Mode } from '@/data';
import { useStore } from '@/store';
import { C, F, N, PAD, R, S, safeBottom } from '@/theme';
import { Button, Chips, Press, T, haptic } from '@/ui';

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <View style={{ marginTop: S.xxl }}>
      <T v="title" style={{ paddingHorizontal: PAD, marginBottom: S.md }}>{label}</T>
      {children}
      {hint && <T v="foot" tone={3} style={{ paddingHorizontal: PAD, marginTop: S.sm }}>{hint}</T>}
    </View>
  );
}

export default function EditarPerfil() {
  const s = useStore();
  const insets = useSafeAreaInsets();
  const [avatar, setAvatar] = useState(s.avatar);
  const [cover, setCover] = useState(s.cover);
  const [bio, setBio] = useState(s.bio);
  const [platform, setPlatform] = useState(s.platform);
  const [mode, setMode] = useState<Mode>(s.mode);

  const save = () => {
    haptic.success();
    s.set({ avatar, cover, avatarSet: s.avatarSet || avatar !== s.avatar, bio: bio.trim(), platform, mode });
    router.back();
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
        <View style={{ alignItems: 'center', paddingTop: S.xl, overflow: 'hidden' }}>
          <Cover color={coverColor(cover, avatar)} height={150} />
          <Avatar id={avatar} size={96} ring={C.bg} />
          <T v="d4" style={{ marginTop: S.md }}>{s.nick}</T>
        </View>

        <Field label="Avatar">
          <View style={styles.grid}>
            {Array.from({ length: AVATAR_COUNT }, (_, i) => (
              <Press
                key={i}
                onPress={() => {
                  haptic.tap();
                  setAvatar(i);
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: avatar === i }}
                accessibilityLabel={`Avatar ${i + 1}`}
                style={[styles.cell, { borderColor: avatar === i ? C.score : 'transparent' }]}>
                <Avatar id={i} size={52} />
              </Press>
            ))}
          </View>
        </Field>

        <Field label="Capa" hint="A cor que fica atrás do seu avatar no perfil.">
          <View style={styles.covers}>
            {[-1, ...COVERS.map((_, i) => i)].map((i) => {
              const on = cover === i;
              return (
                <Press
                  key={i}
                  onPress={() => {
                    haptic.tap();
                    setCover(i);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={i < 0 ? 'Capa na cor do avatar' : `Capa ${i + 1}`}
                  style={[styles.swatchRing, { borderColor: on ? C.text : 'transparent' }]}>
                  <View style={[styles.swatch, { backgroundColor: coverColor(i, avatar) }]}>
                    {i < 0 && <Avatar id={avatar} size={26} />}
                  </View>
                </Press>
              );
            })}
          </View>
        </Field>

        <Field label="Bio" hint={`${bio.length}/120 · o que você joga, quando e o que procura.`}>
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Ex.: Box fight toda noite depois das 21h. Procurando duo para cash cup."
            placeholderTextColor={C.text3}
            multiline
            maxLength={120}
            selectionColor={C.score}
            style={styles.input}
          />
        </Field>

        <Field label="Plataforma">
          <Chips items={PLATFORMS} value={platform} onChange={setPlatform} />
        </Field>

        <Field label="Modo favorito">
          <Chips items={MODES} value={mode} onChange={(m) => setMode(m as Mode)} />
        </Field>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: safeBottom(insets.bottom) + S.sm }]}>
        <Button label="Salvar" onPress={save} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: PAD - 4, rowGap: S.sm },
  cell: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 999, borderWidth: 2.5 },
  covers: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm, paddingHorizontal: PAD - 4 },
  swatchRing: { width: 52, height: 52, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  input: { marginHorizontal: PAD, minHeight: 96, backgroundColor: C.raised, borderRadius: R.sm, paddingHorizontal: S.lg, paddingTop: S.md, color: C.text, fontFamily: F.body, fontSize: 17, textAlignVertical: 'top' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: PAD, paddingTop: S.md, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: N[3] },
});
