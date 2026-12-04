import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useStore } from '@/store';
import { C, N, PAD, R, S } from '@/theme';
import { Button, Icon, Segmented, T } from '@/ui';

type Plan = { id: 'Free' | 'Pro' | 'Elite' | 'Org'; name: string; price: string; per?: string; who: string; items: string[] };

const NOVA: Plan[] = [
  { id: 'Free', name: 'Jogador', price: 'Grátis', who: 'Para todo mundo que joga.', items: ['Todas as aulas e trilhas', 'Entrar em qualquer sala pública', 'Comunidade, grupos e chat', 'Criar 1 sala com até 16 jogadores', 'Rankings internos'] },
  { id: 'Org', name: 'Org', price: 'R$ 19,90', per: '/mês', who: 'Para quem organiza treinos e campeonatos.', items: ['Até 20 salas ativas, 100 jogadores cada', 'Check-in automático e lista de espera', 'Gestão de equipes e capitães', 'Chaves e relatórios de campeonato', 'Comunidades privadas'] },
];
const VISUAL = { name: 'Visual', price: 'A definir', who: 'Extra opcional só de aparência, sem nenhuma vantagem em partida.', items: ['Molduras e avatares exclusivos', 'Destaque no perfil'] };

const ORIGINAL: Plan[] = [
  { id: 'Free', name: 'Free', price: 'R$ 0', who: 'Jornada básica.', items: ['Guias e comunidade', 'Salas públicas', '1 sala criada, até 16 jogadores'] },
  { id: 'Pro', name: 'Pro', price: 'R$ 19,90', per: '/mês', who: 'Mais espaço para treinar.', items: ['5 salas criadas, até 32 jogadores', 'Comunidades privadas', 'Estatísticas avançadas'] },
  { id: 'Elite', name: 'Elite', price: 'R$ 39,90', per: '/mês', who: 'Organização avançada.', items: ['20 salas criadas, até 100 jogadores', 'Personalização exclusiva', 'Destaque de perfil'] },
];

function PlanBlock({ plan, current, onPick }: { plan: Plan; current: boolean; onPick: () => void }) {
  return (
    <View style={[styles.plan, current && { borderColor: C.score }]}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <T v="d2">{plan.name}</T>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <T v="d3" tone={plan.id === 'Free' ? 2 : 'score'}>{plan.price}</T>
          {plan.per && <T v="foot" tone={3}>{plan.per}</T>}
        </View>
      </View>
      <T v="callout" tone={2} style={{ marginTop: 4 }}>{plan.who}</T>
      <View style={{ marginTop: S.lg, gap: S.sm }}>
        {plan.items.map((it) => (
          <View key={it} style={{ flexDirection: 'row', gap: S.sm, alignItems: 'center' }}>
            <Icon name="check" size={14} color={C.text2} />
            <T v="callout" style={{ flex: 1 }}>{it}</T>
          </View>
        ))}
      </View>
      <Button label={current ? 'Seu plano' : plan.id === 'Free' ? 'Voltar para o grátis' : 'Simular ativação'} kind={current ? 'quiet' : plan.id === 'Free' ? 'secondary' : 'primary'} disabled={current} onPress={onPick} style={{ marginTop: S.lg }} />
    </View>
  );
}

export default function Planos() {
  const s = useStore();
  const [model, setModel] = useState<'Proposta nova' | 'Proposta original'>('Proposta nova');
  const plans = model === 'Proposta nova' ? NOVA : ORIGINAL;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 60 }}>
      <T v="callout" tone={2} style={{ paddingHorizontal: PAD, marginTop: S.md, marginBottom: S.lg }}>
        Compare os dois modelos. Na proposta nova, jogar e aprender é sempre grátis e quem paga é quem organiza.
      </T>
      <Segmented items={['Proposta nova', 'Proposta original'] as const} value={model} onChange={setModel} />
      <View style={{ marginTop: S.xl, gap: S.md, paddingHorizontal: PAD }}>
        {plans.map((p) => (
          <PlanBlock key={p.id} plan={p} current={s.plan === p.id} onPick={() => s.set({ plan: p.id })} />
        ))}
        {model === 'Proposta nova' && (
          <View style={[styles.plan, { borderStyle: 'dashed' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <T v="d2">{VISUAL.name}</T>
              <T v="d4" tone={3}>{VISUAL.price}</T>
            </View>
            <T v="callout" tone={2} style={{ marginTop: 4 }}>{VISUAL.who}</T>
            <View style={{ marginTop: S.lg, gap: S.sm }}>
              {VISUAL.items.map((it) => (
                <View key={it} style={{ flexDirection: 'row', gap: S.sm, alignItems: 'center' }}>
                  <Icon name="check" size={14} color={C.text2} />
                  <T v="callout">{it}</T>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
      <T v="cap" tone={3} style={{ paddingHorizontal: PAD, marginTop: S.xl, textAlign: 'center' }}>
        Denúncia, bloqueio e privacidade são sempre grátis. Valores ilustrativos: nada é cobrado neste protótipo.
      </T>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  plan: { backgroundColor: C.surface, borderRadius: R.sm, padding: S.xl, borderWidth: 1.5, borderColor: N[3] },
});
