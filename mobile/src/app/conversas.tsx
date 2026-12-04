import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { ThreadAvatar } from '@/broadcast';
import { PLAYERS, threadMeta } from '@/data';
import { useStore } from '@/store';
import { AREA, C, F, N, PAD, R, S } from '@/theme';
import { Chip, Icon, Press, T, ease } from '@/ui';

const FILTERS = ['Todas', 'Não lidas', 'Diretas', 'Grupos'] as const;

export default function Conversas() {
  const s = useStore();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Todas');

  const rows = [...s.threads]
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))
    .map((t) => ({ t, meta: threadMeta(t.id), last: s.messages[t.id]?.at(-1) }))
    .filter(({ t, meta }) => {
      if (filter === 'Não lidas' && !t.unread) return false;
      if (filter === 'Diretas' && t.kind !== 'dm') return false;
      if (filter === 'Grupos' && t.kind !== 'group') return false;
      return !q || meta.name.toLowerCase().includes(q.trim().toLowerCase());
    });
  const unread = s.threads.filter((t) => t.unread).length;
  const online = PLAYERS.filter((p) => p.online);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <View style={styles.search}>
        <Icon name="search" size={18} color={C.text3} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Buscar conversa"
          placeholderTextColor={C.text3}
          selectionColor={AREA.community}
          style={styles.searchInput}
          accessibilityLabel="Buscar conversa"
        />
        {!!q && (
          <Press onPress={() => setQ('')} accessibilityRole="button" accessibilityLabel="Limpar busca" hitSlop={10}>
            <Icon name="close" size={16} color={C.text3} />
          </Press>
        )}
      </View>

      {!q && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PAD, gap: S.lg, paddingTop: S.lg }}>
          {online.map((p) => (
            <Press key={p.id} onPress={() => router.push(`/chat?id=dm-${p.id}`)} accessibilityRole="button" accessibilityLabel={`Conversar com ${p.nick}`} highlight={false} style={{ alignItems: 'center', width: 60 }}>
              <ThreadAvatar id={`dm-${p.id}`} size={56} />
              <T v="cap" tone={2} numberOfLines={1} style={{ marginTop: 6 }}>
                {p.nick}
              </T>
            </Press>
          ))}
        </ScrollView>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PAD, gap: S.sm, paddingVertical: S.lg }}>
        {FILTERS.map((f) => (
          <Chip key={f} label={f === 'Não lidas' && unread ? `Não lidas · ${unread}` : f} on={filter === f} onPress={() => setFilter(f)} />
        ))}
      </ScrollView>

      {rows.map(({ t, meta, last }) => {
        const mine = last?.me;
        const who = mine ? 'Você: ' : meta.kind === 'group' && last ? `${last.author}: ` : '';
        const preview = last ? (last.image && !last.text ? '📷 Foto' : last.text) : 'Diga oi';
        return (
          <Animated.View key={t.id} entering={FadeIn.duration(220)} layout={LinearTransition.duration(240).easing(ease)}>
            <Press onPress={() => router.push(`/chat?id=${t.id}`)} accessibilityRole="button" accessibilityLabel={`${meta.name}${t.unread ? `, ${t.unread} não lidas` : ''}`} scaleTo={0.99} style={styles.row}>
              <ThreadAvatar id={t.id} />
              <View style={styles.rowMain}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <T v="title" numberOfLines={1} style={{ flexShrink: 1 }}>
                    {meta.name}
                  </T>
                  {t.muted && <Icon name="mute" size={13} color={C.text3} />}
                  <View style={{ flex: 1 }} />
                  <T v="cap" style={{ color: t.unread && !t.muted ? AREA.community : C.text3, fontWeight: t.unread ? '700' : '400' }}>
                    {last?.time ?? ''}
                  </T>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 }}>
                  {mine && <Icon name={last.read ? 'read' : 'check'} size={14} color={last.read ? AREA.learn : C.text3} />}
                  <T v="foot" tone={t.unread ? 1 : 3} numberOfLines={1} style={{ flex: 1 }}>
                    <T v="foot" tone={t.unread ? 2 : 3}>
                      {who}
                    </T>
                    {preview}
                  </T>
                  {t.pinned && !t.unread && <Icon name="pin" size={13} color={C.text3} />}
                  {!!t.unread && (
                    <View style={[styles.badge, { backgroundColor: t.muted ? N[5] : AREA.community }]}>
                      <T v="cap" style={{ color: C.onScore, fontWeight: '700' }}>
                        {t.unread}
                      </T>
                    </View>
                  )}
                </View>
              </View>
            </Press>
          </Animated.View>
        );
      })}

      {!rows.length && (
        <View style={{ alignItems: 'center', paddingVertical: S.xxl, paddingHorizontal: PAD + S.xl }}>
          <Icon name="chat" size={28} color={C.text3} />
          <T v="callout" tone={2} style={{ marginTop: S.md, textAlign: 'center' }}>
            {q ? `Nenhuma conversa com "${q}".` : filter === 'Não lidas' ? 'Tudo lido por aqui.' : 'Nenhuma conversa neste filtro.'}
          </T>
        </View>
      )}

      <T v="cap" tone={3} style={{ paddingHorizontal: PAD, marginTop: S.xl, textAlign: 'center' }}>
        Conversas de demonstração. Nenhuma mensagem é entregue a ninguém.
      </T>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: S.sm, marginHorizontal: PAD, marginTop: S.sm, paddingHorizontal: S.md, minHeight: 44, backgroundColor: C.surface, borderRadius: R.sm },
  searchInput: { flex: 1, color: C.text, fontFamily: F.body, fontSize: 16, paddingVertical: 10, outlineStyle: 'none' } as never,
  row: { flexDirection: 'row', alignItems: 'center', gap: S.md, paddingLeft: PAD, minHeight: 76 },
  rowMain: { flex: 1, paddingRight: PAD, paddingVertical: S.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: N[3] },
  badge: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
});
