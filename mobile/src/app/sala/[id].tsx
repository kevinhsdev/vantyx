import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/broadcast';
import { GROUPS, MODE_TAG, PLAYERS } from '@/data';
import { useStore } from '@/store';
import { C, F, MODE_HUE, N, PAD, R, S, safeBottom } from '@/theme';
import { Button, Icon, LiveTag, Rolling, Stamp, T } from '@/ui';

export default function Sala() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useStore();
  // 8 vagas por linha: 16 fecha em duas linhas cheias.
  const slot = Math.floor((useWindowDimensions().width - PAD * 2 - 6 * 7) / 8);
  const insets = useSafeAreaInsets();
  const room = s.rooms.find((r) => r.id === id);
  if (!room) return <T v="body" style={{ padding: PAD }}>Esta sala não existe mais.</T>;

  const joined = s.joined.includes(room.id);
  const full = room.filled >= room.cap;
  const others = PLAYERS.filter((p) => p.nick !== room.host);
  const slots = Array.from({ length: Math.min(room.cap, 16) }, (_, i) => {
    if (i === 0) return { nick: room.host, avatar: room.mine ? s.avatar : (PLAYERS.find((p) => p.nick === room.host)?.avatar ?? 0), host: true };
    if (joined && i === 1 && !room.mine) return { nick: s.nick, avatar: s.avatar, me: true };
    const taken = i < room.filled;
    return taken ? { nick: others[i % others.length].nick, avatar: others[i % others.length].avatar } : null;
  });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 160 }}>
        <View style={{ flexDirection: 'row', marginHorizontal: PAD, marginTop: S.md, height: 96 }}>
          <View style={{ width: 96, backgroundColor: MODE_HUE[room.mode] ?? C.text, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.displayBlack, fontSize: 44, color: C.onScore }}>{MODE_TAG[room.mode]}</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: C.surface, padding: S.md, justifyContent: 'center' }}>
            <T v="d3" numberOfLines={2}>{room.title}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, marginTop: 6 }}>
              {room.state === 'ao vivo' ? <LiveTag label="Agora" /> : <T v="foot" tone={2}>{room.when}</T>}
              <Icon name={room.privacy === 'Pública' ? 'globe' : 'lock'} size={12} color={C.text3} />
              <T v="foot" tone={3}>{room.privacy}</T>
            </View>
          </View>
        </View>

        <View style={{ marginHorizontal: PAD, marginTop: S.xl, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <T v="foot" tone={3}>Vagas ocupadas</T>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 4 }}>
              <Rolling value={room.filled} size={56} color={full ? C.text3 : C.text} />
              <T v="d2" tone={3}>/{room.cap}</T>
            </View>
          </View>
          <View style={{ gap: S.sm, alignItems: 'flex-end' }}>
            {joined && !room.mine && <Stamp kind="inscrito" />}
            {room.mine && <Stamp kind="check-in" />}
            {full && !joined && <Stamp kind="cheio" />}
          </View>
        </View>

        <View style={{ marginHorizontal: PAD, marginTop: S.xl, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {slots.map((p, i) => (
            <View key={i} style={[styles.slot, { width: slot, height: slot }, !p && styles.slotEmpty, p && 'me' in p && p.me && { borderColor: C.score, borderWidth: 1.5 }]} accessibilityLabel={p ? p.nick : 'Vaga livre'}>
              {p ? <Avatar id={p.avatar} size={slot - 8} /> : <Icon name="plus" size={16} color={N[5]} />}
            </View>
          ))}
        </View>
        <T v="foot" tone={3} style={{ marginHorizontal: PAD, marginTop: S.sm }}>Organizada por {room.host}{room.group ? ` · ${room.group}` : ''}</T>

        <View style={{ marginHorizontal: PAD, marginTop: S.xxxl }}>
          <T v="d4" accessibilityRole="header">Regras</T>
          <T v="body" tone={2} style={{ marginTop: S.sm }}>{room.rules}</T>
        </View>

        <View style={[styles.code, { marginHorizontal: PAD, marginTop: S.xl }]}>
          <Icon name="lock" size={16} color={joined ? C.score : C.text3} />
          {joined ? (
            <View style={{ flex: 1 }}>
              <T v="foot" tone={2}>Código para entrar no jogo</T>
              <Text selectable style={{ fontFamily: F.displayBlack, fontSize: 28, color: C.text, letterSpacing: 1 }}>{room.code}</Text>
            </View>
          ) : (
            <T v="foot" tone={2} style={{ flex: 1 }}>O código da partida aparece só para quem está na sala.</T>
          )}
        </View>
        <T v="cap" tone={3} style={{ marginHorizontal: PAD, marginTop: S.md }}>
          Criar uma sala no VANTYX não cria a partida dentro do Fortnite. Use o código no modo personalizado.
        </T>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: safeBottom(insets.bottom) + S.sm }]}>
        {room.mine ? (
          <Button label="Convidar parceiros" icon="plus" onPress={() => router.push('/competitivo?aba=Jogadores')} />
        ) : joined ? (
          <View style={{ flexDirection: 'row', gap: S.sm }}>
            <Button label="Sair" kind="quiet" onPress={() => s.toggleRoom(room.id)} style={{ flex: 1 }} />
            <Button label="Chat da sala" kind="secondary" icon="chat" onPress={() => {
                // Sala de grupo abre o grupo; sala avulsa abre a conversa com quem organiza.
                const g = GROUPS.find((x) => x.name === room.group);
                const host = PLAYERS.find((x) => x.nick === room.host);
                router.push(`/chat?id=${g ? g.id : host ? `dm-${host.id}` : 'g2'}`);
              }} style={{ flex: 2 }} />
          </View>
        ) : (
          <Button label={full ? 'Sala lotada' : 'Entrar na sala'} disabled={full} onPress={() => s.toggleRoom(room.id)} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { borderRadius: R.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface },
  slotEmpty: { borderWidth: 1, borderColor: N[4], borderStyle: 'dashed', backgroundColor: 'transparent' },
  code: { flexDirection: 'row', alignItems: 'center', gap: S.md, backgroundColor: C.surface, borderRadius: R.sm, padding: S.lg, minHeight: 72 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: PAD, paddingTop: S.md, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: N[3] },
});
