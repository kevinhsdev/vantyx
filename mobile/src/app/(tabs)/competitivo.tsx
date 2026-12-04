import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Avatar, Cut, RoomRow } from '@/broadcast';
import { MODES, PLAYERS, TOURNAMENTS } from '@/data';
import { useStore } from '@/store';
import { AREA, C, N, PAD, R, S } from '@/theme';
import { Button, Chips, Demo, Icon, Press, Screen, Segmented, Stamp, T, haptic } from '@/ui';

const TABS = ['Salas', 'Campeonatos', 'Jogadores'] as const;
type Tab = (typeof TABS)[number];

export default function Competitivo() {
  const params = useLocalSearchParams<{ aba?: Tab }>();
  const s = useStore();
  const [tab, setTab] = useState<Tab>(params.aba && TABS.includes(params.aba) ? params.aba : 'Salas');
  const [mode, setMode] = useState('Todas');
  const [invited, setInvited] = useState<string[]>([]);
  const rooms = mode === 'Todas' ? s.rooms : s.rooms.filter((r) => r.mode === mode);

  return (
    <Screen
      title="Competitivo"
      icon="compete"
      accent={AREA.compete}
      right={
        <Press onPress={() => router.push('/criar-sala')} accessibilityRole="button" accessibilityLabel="Criar sala" style={styles.add}>
          <Icon name="plus" size={22} color={C.onScore} />
        </Press>
      }>
      <Segmented items={TABS} value={tab} onChange={setTab} />

      {tab === 'Salas' && (
        <>
          <View style={{ marginTop: S.lg, marginBottom: S.sm }}>
            <Chips items={['Todas', ...MODES]} value={mode} onChange={setMode} />
          </View>
          {rooms.map((r, i) => (
            <RoomRow key={r.id} index={i} room={r} joined={s.joined.includes(r.id)} onPress={() => router.push(`/sala/${r.id}`)} />
          ))}
          {rooms.length === 0 && (
            <View
              style={{
                paddingHorizontal: PAD,
                paddingVertical: S.xxxl,
                alignItems: 'flex-start',
                gap: S.md,
              }}>
              <T v="d3">Nenhuma sala de {mode} agora</T>
              <T v="callout" tone={2}>
                Abra a primeira. Quem segue {mode} no VANTYX vê sua sala na hora.
              </T>
              <Button
                label={`Criar sala de ${mode}`}
                icon="plus"
                onPress={() => router.push(`/criar-sala?modo=${encodeURIComponent(mode)}`)}
                style={{ marginTop: S.sm }}
              />
            </View>
          )}
          <Demo />
        </>
      )}

      {tab === 'Campeonatos' && (
        <View style={{ marginTop: S.xl, gap: S.xl }}>
          {TOURNAMENTS.map((t) => {
            const inn = s.tournaments.includes(t.id);
            const full = t.teams >= t.cap;
            return (
              <Press
                key={t.id}
                onPress={() => router.push(`/campeonato/${t.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`${t.name}, ${t.date}`}
                style={{ marginHorizontal: PAD }}>
                <Cut
                  fill={C.text}
                  cut={18}
                  style={{
                    paddingVertical: S.md,
                    paddingHorizontal: S.lg,
                    paddingRight: 34,
                  }}>
                  <T v="d3" tone="on">
                    {t.name}
                  </T>
                  <T v="foot" tone="on" style={{ fontWeight: '600', marginTop: 2 }}>
                    {t.mode} · {t.date}
                  </T>
                </Cut>
                <View
                  style={{
                    backgroundColor: C.surface,
                    padding: S.lg,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: S.md,
                  }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <T v="foot" tone={2}>
                      {t.format} · {t.teams + (inn ? 1 : 0)} de {t.cap} vagas
                    </T>
                    <T v="foot" tone={3}>
                      Prêmio virtual: {t.prize}
                    </T>
                  </View>
                  {inn ? <Stamp kind="inscrito" /> : full ? <Stamp kind="cheio" /> : <Icon name="chevron" size={14} color={N[5]} />}
                </View>
              </Press>
            );
          })}
          <Demo>Campeonatos de demonstração. Sem apostas, depósitos ou prêmios em dinheiro.</Demo>
        </View>
      )}

      {tab === 'Jogadores' && (
        <View style={{ marginTop: S.lg }}>
          <Press onPress={() => router.push('/rankings')} accessibilityRole="button" style={[styles.row, { borderTopWidth: 0 }]}>
            <View style={styles.rankIcon}>
              <Icon name="rank" size={20} color={C.score} />
            </View>
            <View style={{ flex: 1 }}>
              <T v="title">Rankings</T>
              <T v="foot" tone={3}>
                Só partidas confirmadas no VANTYX
              </T>
            </View>
            <Icon name="chevron" size={14} color={N[5]} />
          </Press>
          {PLAYERS.map((p) => {
            const inv = invited.includes(p.id);
            return (
              <View key={p.id} style={styles.row}>
                <Press
                  onPress={() => router.push(`/jogador/${p.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={`${p.nick}, ${p.level}, ${p.platform}`}
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: S.md,
                  }}>
                  <View>
                    <Avatar id={p.avatar} size={48} />
                    {p.online && <View style={styles.online} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <T v="title" numberOfLines={1}>
                      {p.nick}
                    </T>
                    <T v="foot" tone={2} numberOfLines={1}>
                      {p.mode} · {p.platform} · {p.region}
                    </T>
                    <T v="cap" tone={3}>
                      Declara: {p.level}
                    </T>
                  </View>
                </Press>
                <Press
                  onPress={() => {
                    setInvited((x) => (inv ? x.filter((i) => i !== p.id) : [...x, p.id]));
                    if (!inv) haptic.success();
                  }}
                  feedback="none"
                  accessibilityRole="button"
                  accessibilityLabel={inv ? `Convite enviado para ${p.nick}` : `Convidar ${p.nick}`}
                  style={[
                    styles.invite,
                    inv && {
                      backgroundColor: 'transparent',
                      borderColor: C.line,
                    },
                  ]}>
                  <T v="foot" style={{ fontWeight: '700', color: inv ? C.text2 : C.text }}>
                    {inv ? 'Convidado' : 'Convidar'}
                  </T>
                </Press>
              </View>
            );
          })}
          <Demo>Perfis de demonstração. Convites não são enviados a ninguém.</Demo>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  add: {
    width: 44,
    height: 44,
    borderRadius: R.sm,
    backgroundColor: C.score,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  row: {
    marginHorizontal: PAD,
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    paddingVertical: S.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: N[4],
  },
  rankIcon: {
    width: 48,
    height: 48,
    borderRadius: R.sm,
    backgroundColor: C.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  online: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: C.text,
    borderWidth: 2,
    borderColor: C.bg,
  },
  invite: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: R.sm,
    backgroundColor: C.raised,
    borderWidth: 1,
    borderColor: C.raised,
    justifyContent: 'center',
  },
});
