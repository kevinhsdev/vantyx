import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { Avatar } from '@/broadcast';
import { useStore, type Settings } from '@/store';
import { AREA, C, N, PAD, R, S, tint } from '@/theme';
import { Chip, Icon, Press, T, haptic, type IconName } from '@/ui';

// Lista agrupada no padrão dos ajustes do sistema: grupos curtos, um assunto por grupo.
function Group({ title, foot, children }: { title?: string; foot?: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: S.xl }}>
      {title && (
        <T v="foot" tone={3} style={{ paddingHorizontal: PAD + S.lg, marginBottom: S.sm, fontWeight: '600' }}>
          {title}
        </T>
      )}
      <View style={styles.group}>{children}</View>
      {foot && (
        <T v="cap" tone={3} style={{ paddingHorizontal: PAD + S.lg, marginTop: S.sm }}>
          {foot}
        </T>
      )}
    </View>
  );
}

function Row({
  icon,
  color,
  label,
  hint,
  value,
  onPress,
  right,
  last,
}: {
  icon: IconName;
  color: string;
  label: string;
  hint?: string;
  value?: string;
  onPress?: () => void;
  right?: ReactNode;
  last?: boolean;
}) {
  const body = (
    <View style={styles.row}>
      <View style={[styles.icon, { backgroundColor: tint(color, 0.16) }]}>
        <Icon name={icon} size={16} color={color} />
      </View>
      <View style={[styles.rowMain, !last && styles.divider]}>
        <View style={{ flex: 1 }}>
          <T v="callout">{label}</T>
          {hint && (
            <T v="cap" tone={3} style={{ marginTop: 1 }}>
              {hint}
            </T>
          )}
        </View>
        {value && (
          <T v="callout" tone={3}>
            {value}
          </T>
        )}
        {right}
        {onPress && <Icon name="chevron" size={13} color={N[5]} />}
      </View>
    </View>
  );
  return onPress ? (
    <Press onPress={onPress} accessibilityRole="button" scaleTo={0.99}>
      {body}
    </Press>
  ) : (
    body
  );
}

function Toggle({ k, ...row }: { k: keyof Settings; icon: IconName; color: string; label: string; hint?: string; last?: boolean }) {
  const s = useStore();
  const value = s.settings[k] as boolean;
  return (
    <Row
      {...row}
      right={
        <Switch
          value={value}
          onValueChange={(v) => {
            haptic.tap();
            s.setting(k, v);
          }}
          trackColor={{ false: N[4], true: C.score }}
          thumbColor="#FFFFFF"
          ios_backgroundColor={N[4]}
          {...(Platform.OS === 'web' ? { activeThumbColor: '#FFFFFF' } : {})}
          accessibilityLabel={row.label}
        />
      }
    />
  );
}

export default function Configuracoes() {
  const s = useStore();
  const paid = s.plan !== 'Free';

  const restart = () => {
    const go = () => s.set({ onboarded: false });
    if (Platform.OS === 'web') return go();
    Alert.alert('Recomeçar a demonstração?', 'Você volta para o início e o que fez nesta sessão se perde.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Recomeçar', style: 'destructive', onPress: go },
    ]);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 60 }}>
      <Press onPress={() => router.push('/editar-perfil')} accessibilityRole="button" scaleTo={0.98} style={[styles.group, styles.me]}>
        <Avatar id={s.avatar} size={56} />
        <View style={{ flex: 1 }}>
          <T v="d4">{s.nick}</T>
          <T v="foot" tone={3} style={{ marginTop: 2 }}>
            Avatar, capa, bio e modo favorito
          </T>
        </View>
        <Icon name="chevron" size={13} color={N[5]} />
      </Press>

      <Press onPress={() => router.push('/planos')} accessibilityRole="button" scaleTo={0.98} style={[styles.group, styles.plan, { marginTop: S.md }]}>
        <View style={[styles.icon, { width: 40, height: 40, borderRadius: 12, backgroundColor: paid ? C.score : tint(C.score, 0.16) }]}>
          <Icon name="crown" size={20} color={paid ? C.onScore : C.score} />
        </View>
        <View style={{ flex: 1 }}>
          <T v="title">{paid ? `Assinatura ${s.plan}` : 'Plano grátis'}</T>
          <T v="foot" tone={3} style={{ marginTop: 1 }}>
            {paid ? 'Ativa na demonstração · gerenciar' : 'Salas maiores, campeonatos e mais'}
          </T>
        </View>
        {!paid && (
          <View style={styles.cta}>
            <T v="foot" tone="on" style={{ fontWeight: '700' }}>
              Ver planos
            </T>
          </View>
        )}
      </Press>

      <Group title="Notificações">
        <Toggle k="notifRooms" icon="versus" color={AREA.compete} label="Salas" hint="Quando uma sala sua vai começar" />
        <Toggle k="notifMessages" icon="chat" color={AREA.community} label="Mensagens" hint="Conversas diretas e menções" />
        <Toggle k="notifCups" icon="medal" color={C.score} label="Campeonatos" hint="Inscrições abrindo e check-in" />
        <Toggle k="weekly" icon="learn" color={AREA.learn} label="Resumo da semana" hint="Seu progresso toda segunda" last />
      </Group>

      <Group title="Privacidade" foot="Bloquear e denunciar são sempre grátis, em qualquer plano.">
        <View style={styles.row}>
          <View style={[styles.icon, { backgroundColor: tint(AREA.profile, 0.16) }]}>
            <Icon name="chat" size={16} color={AREA.profile} />
          </View>
          <View style={[styles.rowMain, styles.divider, { flexDirection: 'column', alignItems: 'stretch', paddingVertical: S.md }]}>
            <T v="callout">Quem pode te mandar mensagem</T>
            <View style={{ marginTop: S.sm, flexDirection: 'row', gap: S.sm }}>
              {(['Todos', 'Seguidores', 'Ninguém'] as const).map((v) => (
                <Chip key={v} label={v} on={s.settings.dmFrom === v} onPress={() => s.setting('dmFrom', v)} />
              ))}
            </View>
          </View>
        </View>
        <Toggle k="showOnline" icon="globe" color={AREA.community} label="Mostrar quando estou online" />
        <Toggle k="publicProfile" icon="profile" color={AREA.profile} label="Perfil público" hint="Desligado, só quem você segue vê seus posts" />
        <Row icon="shield" color={C.text2} label="Bloqueados" value="Nenhum" last />
      </Group>

      <Group title="App">
        <Toggle k="haptics" icon="bolt" color={C.score} label="Vibração" hint="Toques leves ao confirmar ações" />
        <Toggle k="reduceMotion" icon="play" color={AREA.learn} label="Reduzir animações" hint="Troca movimentos por transições simples" />
        <Row icon="globe" color={C.text2} label="Idioma" value="Português" last />
      </Group>

      <Group title="Sobre">
        <Row icon="play" color={AREA.learn} label="Ver o tutorial de novo" onPress={() => router.push('/rever-tutorial')} />
        <Row icon="info" color={C.text2} label="Versão" value="0.1 · demonstração" />
        <Row icon="flag" color={C.text2} label="Plataformas" value={`Você joga no ${s.platform}`} onPress={() => router.push('/editar-perfil')} last />
      </Group>

      <View style={[styles.group, { marginTop: S.xl }]}>
        <Press onPress={restart} accessibilityRole="button" scaleTo={0.99} feedback="warn" style={{ minHeight: 52, alignItems: 'center', justifyContent: 'center' }}>
          <T v="callout" tone="live" style={{ fontWeight: '600' }}>
            Recomeçar a demonstração
          </T>
        </Press>
      </View>
      <T v="cap" tone={3} style={{ paddingHorizontal: PAD, marginTop: S.xl, textAlign: 'center' }}>
        VANTYX é independente e não é afiliado à Epic Games.
      </T>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  group: { marginHorizontal: PAD, backgroundColor: C.surface, borderRadius: R.md, overflow: 'hidden' },
  me: { flexDirection: 'row', alignItems: 'center', gap: S.md, padding: S.lg, marginTop: S.lg },
  plan: { flexDirection: 'row', alignItems: 'center', gap: S.md, padding: S.lg },
  cta: { backgroundColor: C.score, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16 },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: S.lg, gap: S.md },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: S.sm, minHeight: 52, paddingRight: S.lg, paddingVertical: S.sm },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: N[4] },
  icon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
});
