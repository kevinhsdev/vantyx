import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/store';
import { C, F, N, PAD, R, S, tint, safeBottom } from '@/theme';
import { Button, Icon, Press, Segmented, T, haptic } from '@/ui';

type Id = 'Free' | 'Pro' | 'Elite' | 'Org';
type Plan = { id: Id; name: string; month: number; who: string; items: string[] };

const NOVA: Plan[] = [
  { id: 'Free', name: 'Jogador', month: 0, who: 'Para todo mundo que joga.', items: ['Todas as aulas e trilhas', 'Entrar em qualquer sala pública', 'Comunidade, grupos e chat', 'Criar 1 sala com até 16 jogadores', 'Rankings internos'] },
  { id: 'Org', name: 'Org', month: 19.9, who: 'Para quem organiza treinos e campeonatos.', items: ['Até 20 salas ativas, 100 jogadores cada', 'Check-in automático e lista de espera', 'Gestão de equipes e capitães', 'Chaves e relatórios de campeonato', 'Comunidades privadas'] },
];
const ORIGINAL: Plan[] = [
  { id: 'Free', name: 'Free', month: 0, who: 'Jornada básica.', items: ['Guias e comunidade', 'Salas públicas', '1 sala criada, até 16 jogadores'] },
  { id: 'Pro', name: 'Pro', month: 19.9, who: 'Mais espaço para treinar.', items: ['5 salas criadas, até 32 jogadores', 'Comunidades privadas', 'Estatísticas avançadas'] },
  { id: 'Elite', name: 'Elite', month: 39.9, who: 'Organização avançada.', items: ['20 salas criadas, até 100 jogadores', 'Personalização exclusiva', 'Destaque de perfil'] },
];
// Comparação lado a lado da proposta nova: o que o grátis já cobre e o que só o Org faz.
const COMPARE: [string, string | boolean, string | boolean][] = [
  ['Aulas, trilhas e comunidade', true, true],
  ['Salas criadas ao mesmo tempo', '1', '20'],
  ['Jogadores por sala', '16', '100'],
  ['Check-in e lista de espera', false, true],
  ['Chaves de campeonato', false, true],
  ['Comunidades privadas', false, true],
];

const brl = (v: number) => `R$ ${v.toFixed(2).replace('.', ',')}`;

function Cell({ v, strong }: { v: string | boolean; strong?: boolean }) {
  if (typeof v === 'string')
    return (
      <T v="foot" style={{ fontWeight: '700', color: strong ? C.score : C.text2, fontVariant: ['tabular-nums'] }}>
        {v}
      </T>
    );
  return v ? <Icon name="check" size={16} color={strong ? C.score : C.text2} /> : <Icon name="minus" size={16} color={N[5]} />;
}

export default function Planos() {
  const s = useStore();
  const insets = useSafeAreaInsets();
  const [model, setModel] = useState<'nova' | 'original'>('nova');
  const [cycle, setCycle] = useState<'Mensal' | 'Anual'>('Anual');
  const plans = model === 'nova' ? NOVA : ORIGINAL;
  const paidPlans = plans.filter((p) => p.month > 0);
  const [pick, setPick] = useState<Id>(paidPlans[0].id);
  const chosen = plans.find((p) => p.id === pick) ?? paidPlans[0];
  const yearly = cycle === 'Anual';
  // Anual = 10 meses: dois de presente. Valores ilustrativos.
  const price = (p: Plan) => (yearly ? (p.month * 10) / 12 : p.month);
  const active = s.plan === chosen.id;

  const switchModel = () => {
    const m = model === 'nova' ? 'original' : 'nova';
    setModel(m);
    setPick((m === 'nova' ? NOVA : ORIGINAL).find((p) => p.month > 0)!.id);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 150 }}>
        {/* Topo */}
        <View style={styles.hero}>
          <T style={styles.heroMark}>VX</T>
          <View style={styles.crown}>
            <Icon name="crown" size={28} color={C.onScore} />
          </View>
          <T v="d1" style={{ marginTop: S.lg, textAlign: 'center' }}>
            Assinatura VANTYX
          </T>
          <T v="callout" tone={2} style={{ marginTop: S.sm, textAlign: 'center', maxWidth: 320 }}>
            {model === 'nova' ? 'Jogar e aprender é sempre grátis. Quem organiza treinos e campeonatos assina o Org.' : 'Modelo em níveis: mais salas e recursos a cada plano.'}
          </T>
        </View>

        <Segmented items={['Mensal', 'Anual'] as const} value={cycle} onChange={setCycle} />
        <T v="cap" style={{ textAlign: 'center', marginTop: S.sm, color: yearly ? C.score : C.text3, fontWeight: '600' }}>
          {yearly ? 'Anual: 2 meses de presente' : 'Troque para anual e ganhe 2 meses'}
        </T>

        {/* Planos pagos para escolher */}
        <View style={{ marginTop: S.xl, gap: S.md, paddingHorizontal: PAD }}>
          {paidPlans.map((p) => {
            const on = p.id === pick;
            return (
              <Press
                key={p.id}
                onPress={() => setPick(p.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                scaleTo={0.98}
                style={[styles.plan, on && { borderColor: C.score, backgroundColor: tint(C.score, 0.06) }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
                  <View style={[styles.radio, on && { borderColor: C.score }]}>{on && <View style={styles.radioDot} />}</View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
                      <T v="d3">{p.name}</T>
                      {p === paidPlans[0] && (
                        <View style={styles.pill}>
                          <T v="cap" tone="on" style={{ fontWeight: '700', fontSize: 10 }}>
                            {model === 'nova' ? 'RECOMENDADO' : 'MAIS ESCOLHIDO'}
                          </T>
                        </View>
                      )}
                      {s.plan === p.id && (
                        <T v="cap" style={{ color: C.score, fontWeight: '700' }}>
                          · ativo
                        </T>
                      )}
                    </View>
                    <T v="foot" tone={3}>
                      {p.who}
                    </T>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Animated.View key={cycle} entering={FadeIn.duration(220)}>
                      <T v="title" style={{ fontVariant: ['tabular-nums'] }}>
                        {brl(price(p))}
                      </T>
                    </Animated.View>
                    <T v="cap" tone={3}>
                      /mês
                    </T>
                  </View>
                </View>
                {on && (
                  <Animated.View entering={FadeIn.duration(220)} style={{ marginTop: S.lg, gap: S.sm, paddingLeft: 36 }}>
                    {p.items.map((it) => (
                      <View key={it} style={{ flexDirection: 'row', gap: S.sm, alignItems: 'center' }}>
                        <Icon name="check" size={14} color={C.score} />
                        <T v="callout" style={{ flex: 1 }}>
                          {it}
                        </T>
                      </View>
                    ))}
                    {yearly && (
                      <T v="cap" tone={3} style={{ marginTop: S.xs }}>
                        {brl(p.month * 10)} cobrados uma vez por ano
                      </T>
                    )}
                  </Animated.View>
                )}
              </Press>
            );
          })}
        </View>

        {/* Comparação */}
        {model === 'nova' && (
          <View style={[styles.plan, { marginHorizontal: PAD, marginTop: S.xl, paddingVertical: S.md }]}>
            <View style={[styles.cmpRow, { borderTopWidth: 0 }]}>
              <T v="foot" tone={3} style={{ flex: 1 }}>
                Compare
              </T>
              <T v="foot" tone={2} style={styles.cmpCol}>
                Grátis
              </T>
              <T v="foot" style={[styles.cmpCol, { color: C.score, fontWeight: '700' }]}>
                Org
              </T>
            </View>
            {COMPARE.map(([label, free, org]) => (
              <View key={label} style={styles.cmpRow}>
                <T v="foot" style={{ flex: 1 }}>
                  {label}
                </T>
                <View style={styles.cmpCol}>
                  <Cell v={free} />
                </View>
                <View style={styles.cmpCol}>
                  <Cell v={org} strong />
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Extra só de aparência */}
        {model === 'nova' && (
          <View style={[styles.plan, { marginHorizontal: PAD, marginTop: S.md, borderStyle: 'dashed', flexDirection: 'row', alignItems: 'center', gap: S.md }]}>
            <Icon name="image" size={20} color={C.text2} />
            <View style={{ flex: 1 }}>
              <T v="title">Visual · a definir</T>
              <T v="foot" tone={3}>
                Extra opcional de molduras, avatares e destaque. Só aparência, nenhuma vantagem em partida.
              </T>
            </View>
          </View>
        )}

        <View style={{ marginTop: S.xl, alignItems: 'center', gap: S.md, paddingHorizontal: PAD }}>
          {s.plan !== 'Free' && (
            <Press onPress={() => s.set({ plan: 'Free' })} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
              <T v="callout" tone={2}>
                Voltar para o grátis
              </T>
            </Press>
          )}
          <Press onPress={switchModel} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
            <T v="foot" tone={3} style={{ textDecorationLine: 'underline' }}>
              {model === 'nova' ? 'Comparar com a proposta original (Pro e Elite)' : 'Voltar para a proposta nova (Org)'}
            </T>
          </Press>
          <T v="cap" tone={3} style={{ textAlign: 'center' }}>
            Denúncia, bloqueio e privacidade são sempre grátis. Valores ilustrativos: nada é cobrado neste protótipo.
          </T>
        </View>
      </ScrollView>

      {/* Ação fixa embaixo */}
      <View style={[styles.footer, { paddingBottom: safeBottom(insets.bottom) + S.sm }]}>
        <Button
          label={active ? `${chosen.name} ativo` : `Assinar ${chosen.name} · ${brl(price(chosen))}/mês`}
          kind={active ? 'quiet' : 'primary'}
          disabled={active}
          onPress={() => {
            haptic.success();
            s.set({ plan: chosen.id });
            setTimeout(() => router.back(), 450);
          }}
        />
        <T v="cap" tone={3} style={{ textAlign: 'center', marginTop: S.sm }}>
          Simulação. Cancele quando quiser.
        </T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingHorizontal: PAD, paddingTop: S.xl, paddingBottom: S.xl, overflow: 'hidden' },
  heroMark: { position: 'absolute', top: -40, fontFamily: F.displayBlack, fontSize: 220, lineHeight: 240, color: tint(C.score, 0.06) },
  crown: { width: 64, height: 64, borderRadius: 20, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center' },
  plan: { backgroundColor: C.surface, borderRadius: R.md, padding: S.lg, borderWidth: 1.5, borderColor: N[3] },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: N[5], alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.score },
  pill: { backgroundColor: C.score, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  cmpRow: { flexDirection: 'row', alignItems: 'center', minHeight: 42, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: N[3] },
  cmpCol: { width: 64, alignItems: 'center', textAlign: 'center' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: PAD, paddingTop: S.md, backgroundColor: C.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: N[3] },
});
