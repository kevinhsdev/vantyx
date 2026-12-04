import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Avatar } from '@/broadcast';
import { PERIODS, PLAYERS, RANK_CATEGORIES } from '@/data';
import { C, F, N, PAD, S } from '@/theme';
import { Chips, Press, Rolling, Segmented, T } from '@/ui';

// Régua fixa de tamanho por posição: a hierarquia vem do tamanho, não de cores extras.
const PODIUM = [{ size: 84, h: 112 }, { size: 64, h: 84 }, { size: 56, h: 64 }];

export default function Rankings() {
  const [cat, setCat] = useState<string>('Geral');
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('Semana');
  const pool = cat === 'Geral' ? PLAYERS : PLAYERS.filter((p) => p.mode === cat || p.mode === 'Box Fight');
  const factor = { Semana: 0.08, Mês: 0.3, Temporada: 1 }[period];
  const list = [...pool].sort((a, b) => b.points - a.points).map((p) => ({ ...p, pts: Math.round(p.points * factor), w: Math.round(p.wins * factor) }));
  const top = list.slice(0, 3);
  const order = [1, 0, 2].filter((i) => top[i]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 60 }}>
      <View style={{ marginTop: S.md }}>
        <Chips items={RANK_CATEGORIES} value={cat} onChange={setCat} />
      </View>
      <View style={{ marginTop: S.md }}>
        <Segmented items={PERIODS} value={period} onChange={setPeriod} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: S.md, marginTop: S.xxl, paddingHorizontal: PAD }}>
        {order.map((i) => {
          const p = top[i];
          const { size, h } = PODIUM[i];
          return (
            <Press key={p.id} onPress={() => router.push(`/jogador/${p.id}`)} accessibilityRole="button" accessibilityLabel={`${i + 1}º lugar, ${p.nick}, ${p.pts} pontos`} style={{ flex: 1, alignItems: 'center' }}>
              <Avatar id={p.avatar} size={size} />
              <T v="title" numberOfLines={1} style={{ marginTop: S.sm }}>{p.nick}</T>
              <View style={[styles.step, { height: h, backgroundColor: i === 0 ? C.score : C.surface }]}>
                <T v="d1" tone={i === 0 ? 'on' : 1}>{i + 1}</T>
                <Rolling value={p.pts} size={16} color={i === 0 ? C.onScore : C.text2} family={F.label} />
              </View>
            </Press>
          );
        })}
      </View>

      <View style={{ marginTop: S.xl }}>
        <View style={[styles.row, { borderTopWidth: 0, minHeight: 32 }]}>
          <T v="cap" tone={3} style={{ width: 28 }}>#</T>
          <T v="cap" tone={3} style={{ flex: 1 }}>Jogador</T>
          <T v="cap" tone={3} style={styles.num}>Vitórias</T>
          <T v="cap" tone={3} style={styles.num}>Pontos</T>
        </View>
        {list.slice(3).map((p, i) => (
          <Press key={p.id} onPress={() => router.push(`/jogador/${p.id}`)} accessibilityRole="button" style={styles.row}>
            <T v="d4" tone={3} style={{ width: 28 }}>{i + 4}</T>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: S.md }}>
              <Avatar id={p.avatar} size={36} />
              <T v="title" numberOfLines={1} style={{ flex: 1 }}>{p.nick}</T>
            </View>
            <T v="callout" tone={2} style={[styles.num, { fontVariant: ['tabular-nums'] }]}>{p.w}</T>
            <T v="callout" style={[styles.num, { fontVariant: ['tabular-nums'], fontWeight: '600' }]}>{p.pts.toLocaleString('pt-BR')}</T>
          </Press>
        ))}
      </View>
      <T v="cap" tone={3} style={{ paddingHorizontal: PAD, marginTop: S.xl, textAlign: 'center' }}>
        Ranking interno de demonstração: conta só partidas confirmadas dentro do VANTYX, nunca dados do Fortnite.
      </T>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  step: { width: '100%', marginTop: S.sm, alignItems: 'center', justifyContent: 'center', gap: 2 },
  row: { marginHorizontal: PAD, minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: S.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: N[4] },
  num: { width: 64, textAlign: 'right' },
});
