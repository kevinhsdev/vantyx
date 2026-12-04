import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { Avatar, Cut, Logo, LowerThird, RoomRow, ScoreBug } from '@/broadcast';
import { LESSONS, PLAYERS, TOURNAMENTS, XP_PER_LEVEL, levelOf } from '@/data';
import { useStore } from '@/store';
import { AREA, C, N, PAD, R, S, tint } from '@/theme';
import { Bar, Demo, Icon, Press, Rolling, Screen, Section, T, type IconName } from '@/ui';

// Atalhos: o que dá para fazer agora, cada um com a cor da sua área.
const SHORTCUTS: { label: string; icon: IconName; color: string; to: '/aprender' | '/competitivo' | '/criar-sala' | '/comunidade' }[] = [
  { label: 'Aprender', icon: 'learn', color: AREA.learn, to: '/aprender' },
  { label: 'Achar sala', icon: 'search', color: AREA.compete, to: '/competitivo' },
  { label: 'Criar sala', icon: 'plus', color: C.score, to: '/criar-sala' },
  { label: 'Galera', icon: 'community', color: AREA.community, to: '/comunidade' },
];

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

export default function Home() {
  const s = useStore();
  const level = levelOf(s.xp);
  const into = s.xp % XP_PER_LEVEL;
  const trail = LESSONS.filter((l) => l.trail === s.level);
  const next = trail.find((l) => !s.done.includes(l.id)) ?? LESSONS.find((l) => !s.done.includes(l.id));
  const doneInTrail = trail.filter((l) => s.done.includes(l.id)).length;
  const rooms = [...s.rooms].sort((a, b) => Number(b.state === 'ao vivo') - Number(a.state === 'ao vivo')).slice(0, 3);
  const cup = TOURNAMENTS[0];
  const partners = PLAYERS.filter((p) => p.online && p.id !== 'p6');

  return (
    <Screen>
      <View style={{ paddingHorizontal: PAD, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: S.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
          <Logo width={30} />
          <T v="callout" tone={2}>{greeting()}</T>
        </View>
        <Press onPress={() => router.push('/rankings')} accessibilityRole="button" accessibilityLabel="Rankings" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="rank" size={22} color={C.text2} />
        </Press>
      </View>

      <ScoreBug nick={s.nick} sub={`${s.level} · ${s.platform} · ${s.mode}`} level={level} streak={s.streak} />
      <View style={{ marginHorizontal: PAD, marginTop: S.sm }}>
        <Bar value={into / XP_PER_LEVEL} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: S.sm }}>
          <T v="foot" tone={2} style={{ fontVariant: ['tabular-nums'] }}>{into} / {XP_PER_LEVEL} XP</T>
          <T v="foot" tone={3}>para o nível {level + 1}</T>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: S.sm, marginHorizontal: PAD, marginTop: S.xl }}>
        {SHORTCUTS.map((a) => (
          <Press key={a.label} onPress={() => router.push(a.to)} accessibilityRole="button" accessibilityLabel={a.label} style={{ flex: 1, backgroundColor: C.surface, borderRadius: R.md, paddingVertical: S.md, alignItems: 'center', gap: S.sm }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: tint(a.color, 0.16), alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={a.icon} size={22} color={a.color} />
            </View>
            <T v="cap" numberOfLines={1} style={{ fontWeight: '600' }}>{a.label}</T>
          </Press>
        ))}
      </View>

      {next && (
        <View style={{ marginTop: S.xxl }}>
          <LowerThird
            label="Continuar aula"
            title={next.title}
            meta={`Aula ${trail.indexOf(next) + 1} de ${trail.length} · ${next.min} min · +${next.xp} XP`}
            progress={trail.length ? doneInTrail / trail.length : undefined}
            onPress={() => router.push(`/aula/${next.id}`)}
          />
        </View>
      )}

      <Section title="Salas hoje" icon="compete" color={AREA.compete} action="Ver todas" onAction={() => router.push('/competitivo')}>
        {rooms.map((r, i) => (
          <RoomRow key={r.id} index={i} room={r} joined={s.joined.includes(r.id)} onPress={() => router.push(`/sala/${r.id}`)} />
        ))}
      </Section>

      <Section title="Parceiros online" icon="community" color={AREA.community} action="Jogadores" onAction={() => router.push('/competitivo?aba=Jogadores')}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PAD, gap: S.md }}>
          {partners.map((p) => (
            <Press key={p.id} onPress={() => router.push(`/jogador/${p.id}`)} accessibilityRole="button" accessibilityLabel={`${p.nick}, ${p.note ?? p.mode}`} style={{ width: 152, backgroundColor: C.surface, borderRadius: R.sm, padding: S.md }}>
              <View>
                <Avatar id={p.avatar} size={52} />
                <View style={{ position: 'absolute', left: 44, top: 44, width: 12, height: 12, borderRadius: 6, backgroundColor: C.text, borderWidth: 2, borderColor: C.surface }} />
              </View>
              <T v="title" numberOfLines={1} style={{ marginTop: S.md }}>{p.nick}</T>
              <T v="foot" tone={2} numberOfLines={2} style={{ marginTop: 2, minHeight: 36 }}>{p.note ?? p.mode}</T>
              <T v="cap" tone={3} style={{ marginTop: S.sm }}>{p.platform} · {p.mode}</T>
            </Press>
          ))}
        </ScrollView>
      </Section>

      <Section title="Campeonato" icon="medal" color={AREA.compete}>
        <Press onPress={() => router.push(`/campeonato/${cup.id}`)} accessibilityRole="button" accessibilityLabel={`${cup.name}, ${cup.date}`} style={{ marginHorizontal: PAD }}>
          <Cut fill={C.text} cut={18} style={{ paddingVertical: S.md, paddingHorizontal: S.lg, paddingRight: 34 }}>
            <T v="d3" tone="on">{cup.name}</T>
            <T v="foot" tone="on" style={{ fontWeight: '600', marginTop: 2 }}>{cup.mode} · {cup.date}</T>
          </Cut>
          <View style={{ backgroundColor: C.surface, flexDirection: 'row', alignItems: 'center', padding: S.lg, gap: S.lg }}>
            <View style={{ flex: 1 }}>
              <T v="foot" tone={2}>{cup.format}</T>
              <T v="foot" tone={3} style={{ marginTop: 2 }}>Prêmio virtual: {cup.prize}</T>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                <Rolling value={cup.teams + (s.tournaments.includes(cup.id) ? 1 : 0)} size={30} />
                <T v="d4" tone={3}>/{cup.cap}</T>
              </View>
              <T v="cap" tone={3}>duplas</T>
            </View>
          </View>
          <View style={{ height: 3, backgroundColor: N[4] }}>
            <View style={{ height: 3, width: `${(cup.teams / cup.cap) * 100}%`, backgroundColor: C.text2 }} />
          </View>
        </Press>
      </Section>

      <Demo>VX são pontos virtuais, sem valor em dinheiro. Jogadores, salas e campeonatos são de demonstração.</Demo>
    </Screen>
  );
}
