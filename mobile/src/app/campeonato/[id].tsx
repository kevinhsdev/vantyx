import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bracket, Cut } from '@/broadcast';
import { BRACKET, TOURNAMENTS } from '@/data';
import { useStore } from '@/store';
import { C, N, PAD, S, safeBottom } from '@/theme';
import { Button, Rolling, Stamp, T } from '@/ui';

const RULES = [
  ['Check-in', 'Abre 30 minutos antes. Quem não fizer check-in perde a vaga para a lista de espera.'],
  ['Desempate', 'Mais rounds vencidos no confronto direto; depois, menor tempo total.'],
  ['Ausência', 'Dez minutos de tolerância. Depois disso, W.O. para a dupla presente.'],
  ['Contestação', 'Envie o print do placar em até 15 minutos. A organização decide e registra.'],
];

export default function Campeonato() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = TOURNAMENTS.find((x) => x.id === id) ?? TOURNAMENTS[0];
  const s = useStore();
  const insets = useSafeAreaInsets();
  const inn = s.tournaments.includes(t.id);
  const teams = t.teams + (inn ? 1 : 0);
  const full = t.teams >= t.cap;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 160 }}>
        <View style={{ marginHorizontal: PAD, marginTop: S.md }}>
          <Cut fill={C.text} cut={22} style={{ padding: S.lg, paddingRight: 40 }}>
            <T v="d2" tone="on">{t.name}</T>
            <T v="callout" tone="on" style={{ fontWeight: '600', marginTop: 4 }}>{t.mode} · {t.date}</T>
          </Cut>
          <View style={{ backgroundColor: C.surface, padding: S.lg, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <View>
              <T v="foot" tone={3}>Inscritos</T>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                <Rolling value={teams} size={44} />
                <T v="d3" tone={3}>/{t.cap}</T>
              </View>
            </View>
            {inn ? <Stamp kind="inscrito" /> : full ? <Stamp kind="cheio" /> : null}
          </View>
        </View>

        <View style={{ marginHorizontal: PAD, marginTop: S.xl }}>
          {[
            ['Formato', t.format],
            ['Prêmio virtual', t.prize],
            ['Organização', 'Vantyx Competitive'],
          ].map(([k, v]) => (
            <View key={k} style={styles.info}>
              <T v="callout" tone={3}>{k}</T>
              <T v="callout" style={{ flex: 1, textAlign: 'right' }}>{v}</T>
            </View>
          ))}
        </View>

        <View style={{ marginTop: S.xxxl }}>
          <T v="d3" style={{ paddingHorizontal: PAD, marginBottom: S.md }} accessibilityRole="header">Chave</T>
          {t.id === 't2' ? (
            <Bracket rounds={BRACKET} />
          ) : (
            <T v="callout" tone={2} style={{ paddingHorizontal: PAD }}>A chave é sorteada depois do check-in, 30 minutos antes do início.</T>
          )}
        </View>

        <View style={{ marginHorizontal: PAD, marginTop: S.xxxl }}>
          <T v="d3" accessibilityRole="header">Regulamento</T>
          {RULES.map(([k, v]) => (
            <View key={k} style={{ marginTop: S.lg }}>
              <T v="title">{k}</T>
              <T v="callout" tone={2} style={{ marginTop: 2 }}>{v}</T>
            </View>
          ))}
        </View>
        <T v="cap" tone={3} style={{ marginHorizontal: PAD, marginTop: S.xxl }}>
          Evento de demonstração. VX são pontos virtuais, sem valor em dinheiro. Sem apostas ou depósitos.
        </T>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: safeBottom(insets.bottom) + S.sm }]}>
        {inn ? (
          <Button label="Cancelar inscrição" kind="quiet" onPress={() => s.toggleTournament(t.id)} />
        ) : (
          <Button label={full ? 'Entrar na lista de espera' : 'Inscrever minha dupla'} kind={full ? 'secondary' : 'primary'} onPress={() => s.toggleTournament(t.id)} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  info: { flexDirection: 'row', gap: S.lg, paddingVertical: S.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: N[4] },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: PAD, paddingTop: S.md, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: N[3] },
});
