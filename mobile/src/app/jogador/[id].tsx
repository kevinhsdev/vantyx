import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Alert, Platform, StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, AVATAR_BG, Cover } from '@/broadcast';
import { PLAYERS } from '@/data';
import { useStore } from '@/store';
import { AREA, C, MODE_HUE, N, PAD, R, S, tint, safeTop } from '@/theme';
import { Bar, Button, Icon, Press, Rolling, T, haptic } from '@/ui';

function confirm(title: string, body: string, ok: string) {
  if (Platform.OS === 'web') return;
  Alert.alert(title, body, [
    { text: 'Cancelar', style: 'cancel' },
    { text: ok, style: 'destructive', onPress: () => haptic.warn() },
  ]);
}

function Stat({ value, label, prefix }: { value: number; label: string; prefix?: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        {prefix && (
          <T v="d4" tone={2}>
            {prefix}
          </T>
        )}
        <Rolling value={value} size={24} />
      </View>
      <T v="cap" tone={3} style={{ marginTop: 2 }}>
        {label}
      </T>
    </View>
  );
}

export default function Jogador() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = PLAYERS.find((x) => x.id === id) ?? PLAYERS[0];
  const s = useStore();
  const insets = useSafeAreaInsets();
  const friend = s.friends.includes(p.id);
  const ranked = [...PLAYERS].sort((a, b) => b.points - a.points);
  const rank = ranked.findIndex((x) => x.id === p.id) + 1;
  const hue = MODE_HUE[p.mode] ?? C.text;
  const mutual = PLAYERS.filter((x) => x.id !== p.id).slice(0, 3);
  const followers = Math.round(p.points / 9) + (friend ? 1 : 0);
  // A barra do topo aparece só depois que o nome sai da tela; antes, só a seta flutuando na capa.
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
  });
  const bar = useAnimatedStyle(() => ({
    opacity: interpolate(y.value, [110, 140], [0, 1], 'clamp'),
  }));

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', paddingTop: safeTop(insets.top) + 64 }}>
          <Cover color={AVATAR_BG[p.avatar % AVATAR_BG.length]} height={safeTop(insets.top) + 200} />
          <View>
            <Avatar id={p.avatar} size={104} ring={C.bg} />
            <View style={[styles.dot, { backgroundColor: p.online ? AREA.community : N[5] }]} />
          </View>
          <T v="d2" style={{ marginTop: S.lg }}>
            {p.nick}
          </T>
          <T v="foot" tone={2} style={{ marginTop: 4 }}>
            {p.online ? 'Online agora' : 'Offline'} · {p.platform} · {p.region}
          </T>
          {p.note && (
            <T
              v="callout"
              style={{
                marginTop: S.md,
                paddingHorizontal: PAD + S.lg,
                textAlign: 'center',
              }}>
              {p.note}.
            </T>
          )}
          <View style={{ flexDirection: 'row', gap: S.sm, marginTop: S.md }}>
            <View style={[styles.tag, { backgroundColor: tint(hue, 0.16) }]}>
              <T v="cap" style={{ color: hue, fontWeight: '700' }}>
                {p.mode}
              </T>
            </View>
            <View style={[styles.tag, { backgroundColor: C.raised }]}>
              <T v="cap" tone={2} style={{ fontWeight: '600' }}>
                {p.level}
              </T>
            </View>
          </View>
        </View>

        <View style={styles.stats}>
          <Stat value={followers} label="Seguidores" />
          <View style={styles.statDiv} />
          <Stat value={p.wins} label="Vitórias" />
          <View style={styles.statDiv} />
          <Stat value={rank} prefix="#" label="Ranking" />
        </View>

        <View
          style={{
            flexDirection: 'row',
            gap: S.sm,
            paddingHorizontal: PAD,
            marginTop: S.lg,
          }}>
          <Button
            label={friend ? 'Seguindo' : 'Seguir'}
            kind={friend ? 'secondary' : 'primary'}
            icon={friend ? 'check' : 'plus'}
            onPress={() => s.toggleFriend(p.id)}
            style={{ flex: 1 }}
          />
          <Button label="Mensagem" kind="secondary" icon="chat" onPress={() => router.push(`/chat?id=dm-${p.id}`)} style={{ flex: 1 }} />
        </View>

        <View style={styles.mutual}>
          <View style={{ flexDirection: 'row' }}>
            {mutual.map((m, i) => (
              <View key={m.id} style={{ marginLeft: i ? -10 : 0 }}>
                <Avatar id={m.avatar} size={28} ring={C.surface} />
              </View>
            ))}
          </View>
          <T v="foot" tone={2} style={{ flex: 1 }}>
            Segue{' '}
            <T v="foot" style={{ fontWeight: '700' }}>
              {mutual[0].nick}
            </T>{' '}
            e mais {mutual.length - 1} que você conhece
          </T>
        </View>

        <View style={styles.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
            <View style={[styles.icon, { backgroundColor: tint(AREA.compete, 0.16) }]}>
              <Icon name="rank" size={16} color={AREA.compete} />
            </View>
            <T v="title" style={{ flex: 1 }}>
              Ranking competitivo
            </T>
            <T v="foot" tone={2}>
              {p.points.toLocaleString('pt-BR')} pts
            </T>
          </View>
          <View style={{ marginTop: S.md }}>
            <Bar value={p.points / ranked[0].points} color={AREA.compete} />
          </View>
          <T v="cap" tone={3} style={{ marginTop: S.sm }}>
            {rank === 1 ? 'Topo do ranking.' : `${(ranked[rank - 2].points - p.points).toLocaleString('pt-BR')} pts do #${rank - 1}.`} Só partidas confirmadas
            no VANTYX contam.
          </T>
        </View>

        <Press onPress={() => router.push(`/criar-sala?modo=${encodeURIComponent(p.mode)}`)} accessibilityRole="button" style={styles.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
            <View style={[styles.icon, { backgroundColor: tint(hue, 0.16) }]}>
              <Icon name="versus" size={16} color={hue} />
            </View>
            <View style={{ flex: 1 }}>
              <T v="title">Chamar para um {p.mode}</T>
              <T v="foot" tone={3}>
                Cria uma sala no modo favorito dele
              </T>
            </View>
            <Icon name="chevron" size={14} color={N[5]} />
          </View>
        </Press>

        <View
          style={{
            marginTop: S.xxl,
            marginHorizontal: PAD,
            flexDirection: 'row',
            gap: S.xl,
          }}>
          <Press
            onPress={() => confirm(`Bloquear ${p.nick}?`, 'Vocês param de ver o conteúdo um do outro e ele não consegue te convidar.', 'Bloquear')}
            accessibilityRole="button"
            style={{ minHeight: 44, justifyContent: 'center' }}>
            <T v="callout" tone={2}>
              Bloquear
            </T>
          </Press>
          <Press
            onPress={() => confirm(`Denunciar ${p.nick}?`, 'A denúncia vai para a fila de moderação com o contexto da conversa.', 'Denunciar')}
            accessibilityRole="button"
            style={{ minHeight: 44, justifyContent: 'center' }}>
            <T v="callout" tone="live">
              Denunciar
            </T>
          </Press>
        </View>
        <T v="cap" tone={3} style={{ paddingHorizontal: PAD, marginTop: S.md }}>
          Perfil de demonstração. Bloquear e denunciar são sempre grátis.
        </T>
      </Animated.ScrollView>

      <Animated.View style={[styles.topBar, { height: safeTop(insets.top) + 56 }, bar]}>
        <T v="title" numberOfLines={1} style={{ marginBottom: 16 }}>
          {p.nick}
        </T>
      </Animated.View>
      <View style={{ position: 'absolute', left: PAD - 4, top: safeTop(insets.top) + 8 }}>
        <Press onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" style={styles.back}>
          <Icon name="back" size={20} />
        </Press>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    backgroundColor: C.bg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: N[3],
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 64,
    pointerEvents: 'none',
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(11,12,15,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
    borderColor: C.bg,
  },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: PAD,
    marginTop: S.xl,
  },
  statDiv: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    backgroundColor: N[4],
  },
  mutual: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    marginHorizontal: PAD,
    marginTop: S.lg,
    padding: S.md,
    backgroundColor: C.surface,
    borderRadius: R.md,
  },
  card: {
    marginHorizontal: PAD,
    marginTop: S.md,
    padding: S.lg,
    backgroundColor: C.surface,
    borderRadius: R.md,
  },
  icon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
