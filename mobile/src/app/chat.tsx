import * as ImagePicker from 'expo-image-picker';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Image, KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AVATAR_BG, Avatar, ThreadAvatar } from '@/broadcast';
import { AUTO_REPLIES, PLAYERS, threadMeta, type Message } from '@/data';
import { useStore } from '@/store';
import { AREA, C, F, N, PAD, R, S, tint, safeTop, safeBottom } from '@/theme';
import { Icon, Press, T, haptic } from '@/ui';

const EMOJIS = ['👍', '❤️', '😂', '🔥', '😮', '🎉'];
const QUICK = ['Bora jogar?', 'Tem vaga na sala?', 'GG!'];

function Dot({ delay }: { delay: number }) {
  const o = useSharedValue(0.3);
  useEffect(() => {
    o.set(withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 300 }), withTiming(0.3, { duration: 300 })), -1)));
  }, [delay, o]);
  const st = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[styles.typingDot, st]} />;
}

// Agrupa as reações iguais: ["🔥","🔥","👍"] vira [["🔥",2],["👍",1]].
const tally = (list: string[]) => Object.entries(list.reduce<Record<string, number>>((a, e) => ({ ...a, [e]: (a[e] ?? 0) + 1 }), {}));

export default function Chat() {
  const { id = 'g1' } = useLocalSearchParams<{ id: string }>();
  const s = useStore();
  const insets = useSafeAreaInsets();
  const meta = threadMeta(id);
  const msgs = s.messages[id] ?? [];
  const [text, setText] = useState('');
  const [reply, setReply] = useState<Message | null>(null);
  const [sel, setSel] = useState<Message | null>(null);
  const [typing, setTyping] = useState<string | null>(null);
  const list = useRef<FlatList<Message>>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const { readThread } = s;
  useEffect(() => {
    readThread(id);
  }, [id, readThread]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Simula a outra ponta: aparece "digitando…" e chega uma resposta curta.
  const simulateReply = () => {
    const pickFrom = () => meta.player ?? PLAYERS.filter((p) => p.online)[Math.floor(Math.random() * 4)];
    let from = PLAYERS[0];
    timers.current.push(
      setTimeout(() => {
        from = pickFrom();
        setTyping(from.nick);
      }, 900),
      setTimeout(() => {
        setTyping(null);
        s.sendMessage(id, { text: AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)], author: from.nick, avatar: from.avatar, me: false });
        haptic.tap();
      }, 2600),
    );
  };

  const send = (body = text, image?: string) => {
    const t = body.trim();
    if (!t && !image) return;
    s.sendMessage(id, { text: t, image, me: true, read: false, reply: reply?.id });
    setText('');
    setReply(null);
    simulateReply();
  };

  const pickImage = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!r.canceled) send('', r.assets[0].uri);
  };

  const byId = (mid?: string) => msgs.find((m) => m.id === mid);
  const status = typing
    ? meta.kind === 'dm'
      ? 'digitando…'
      : `${typing} está digitando…`
    : meta.group
      ? `${meta.group.members.toLocaleString('pt-BR')} membros · ${meta.group.online} online`
      : meta.online
        ? 'online'
        : 'visto por último hoje';

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: safeTop(insets.top) + S.xs }]}>
        <Press onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" style={styles.headerBtn}>
          <Icon name="back" size={22} />
        </Press>
        <Press
          onPress={() => meta.player && router.push(`/jogador/${meta.player.id}`)}
          disabled={!meta.player}
          accessibilityRole={meta.player ? 'button' : undefined}
          highlight={false}
          scaleTo={0.98}
          style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: S.md }}>
          <ThreadAvatar id={id} size={38} />
          <View style={{ flex: 1 }}>
            <T v="title" numberOfLines={1}>
              {meta.name}
            </T>
            <T v="cap" numberOfLines={1} style={{ color: typing || meta.online ? AREA.community : C.text3 }}>
              {status}
            </T>
          </View>
        </Press>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={list}
          data={msgs}
          keyExtractor={(m) => m.id}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: msgs.length > 0 })}
          contentContainerStyle={{ paddingHorizontal: S.md, paddingVertical: S.lg, flexGrow: 1 }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <ThreadAvatar id={id} size={84} />
              <T v="d3" style={{ marginTop: S.lg }}>
                {meta.name}
              </T>
              <T v="callout" tone={2} style={{ marginTop: S.xs, textAlign: 'center' }}>
                {meta.player ? `${meta.player.mode} · ${meta.player.level} · ${meta.player.platform}` : meta.group?.about}
              </T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: S.sm, marginTop: S.xl }}>
                {QUICK.map((q) => (
                  <Press key={q} onPress={() => send(q)} accessibilityRole="button" style={styles.quick}>
                    <T v="foot" style={{ fontWeight: '600' }}>
                      {q}
                    </T>
                  </Press>
                ))}
              </View>
            </View>
          }
          ListFooterComponent={
            typing ? (
              <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} style={[styles.bubble, styles.theirs, styles.typing]}>
                <Dot delay={0} />
                <Dot delay={150} />
                <Dot delay={300} />
              </Animated.View>
            ) : undefined
          }
          renderItem={({ item: m, index }) => {
            const prev = msgs[index - 1];
            const next = msgs[index + 1];
            const sameAsPrev = !!prev && prev.me === m.me && prev.author === m.author && !m.day;
            const sameAsNext = !!next && next.me === m.me && next.author === m.author && !next.day;
            const showName = meta.kind === 'group' && !m.me && !sameAsPrev;
            const quoted = byId(m.reply);
            const hue = AVATAR_BG[Math.max(0, m.avatar) % AVATAR_BG.length];
            return (
              <View>
                {m.day && (
                  <View style={styles.day}>
                    <T v="cap" tone={2} style={{ fontWeight: '600' }}>
                      {m.day}
                    </T>
                  </View>
                )}
                <Animated.View
                  entering={index >= msgs.length - 1 ? FadeInDown.duration(220) : undefined}
                  style={{ flexDirection: m.me ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: S.sm, marginTop: sameAsPrev ? 2 : S.md }}>
                  {meta.kind === 'group' && !m.me && <View style={{ width: 30 }}>{!sameAsNext && <Avatar id={m.avatar} size={30} />}</View>}
                  <View style={{ maxWidth: '78%', alignItems: m.me ? 'flex-end' : 'flex-start' }}>
                    <Press
                      onLongPress={() => {
                        haptic.press();
                        setSel(m);
                      }}
                      delayLongPress={280}
                      accessibilityRole="button"
                      accessibilityHint="Toque e segure para reagir ou responder"
                      highlight={false}
                      scaleTo={0.98}
                      style={[
                        styles.bubble,
                        m.me ? styles.mine : styles.theirs,
                        m.me ? sameAsNext && { borderBottomRightRadius: 6 } : sameAsNext && { borderBottomLeftRadius: 6 },
                        m.me ? sameAsPrev && { borderTopRightRadius: 6 } : sameAsPrev && { borderTopLeftRadius: 6 },
                        !!m.image && { padding: 4 },
                      ]}>
                      {showName && (
                        <T v="foot" style={{ color: hue, fontWeight: '700', marginBottom: 2, paddingHorizontal: m.image ? 8 : 0 }}>
                          {m.author}
                        </T>
                      )}
                      {quoted && (
                        <View style={[styles.quote, { backgroundColor: m.me ? 'rgba(18,20,25,0.08)' : C.raised }]}>
                          <T v="cap" style={{ fontWeight: '700', color: m.me ? C.onScore : AREA.community }}>
                            {quoted.me ? 'Você' : quoted.author}
                          </T>
                          <T v="cap" numberOfLines={2} style={{ color: m.me ? 'rgba(18,20,25,0.7)' : C.text2 }}>
                            {quoted.text || '📷 Foto'}
                          </T>
                        </View>
                      )}
                      {m.image && <Image source={{ uri: m.image }} style={styles.image} accessibilityLabel="Foto enviada" />}
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'flex-end', columnGap: S.sm, paddingHorizontal: m.image ? 8 : 0, paddingBottom: m.image ? 4 : 0 }}>
                        {!!m.text && (
                          <T v="callout" tone={m.me ? 'on' : 1} style={{ flexShrink: 1 }}>
                            {m.text}
                          </T>
                        )}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 1 }}>
                          <T v="cap" style={{ fontSize: 11, color: m.me ? 'rgba(18,20,25,0.55)' : C.text3 }}>
                            {m.time}
                          </T>
                          {m.me && <Icon name={m.read ? 'read' : 'check'} size={13} color={m.read ? '#3A6FD8' : 'rgba(18,20,25,0.45)'} />}
                        </View>
                      </View>
                    </Press>
                    {!!m.reactions?.length && (
                      <Press onPress={() => s.react(id, m.id, m.reactedByMe ?? m.reactions![0])} accessibilityRole="button" accessibilityLabel="Reações" style={styles.reactions}>
                        {tally(m.reactions).map(([e, n]) => (
                          <T key={e} v="cap" style={{ fontSize: 13 }}>
                            {e}
                            {n > 1 ? <T v="cap" tone={2}>{` ${n}`}</T> : null}
                          </T>
                        ))}
                      </Press>
                    )}
                  </View>
                </Animated.View>
              </View>
            );
          }}
        />

        {reply && (
          <Animated.View entering={FadeInDown.duration(200)} style={styles.replyBar}>
            <Icon name="reply" size={18} color={AREA.community} />
            <View style={{ flex: 1 }}>
              <T v="cap" style={{ color: AREA.community, fontWeight: '700' }}>
                Respondendo {reply.me ? 'a você' : reply.author}
              </T>
              <T v="cap" tone={2} numberOfLines={1}>
                {reply.text || '📷 Foto'}
              </T>
            </View>
            <Press onPress={() => setReply(null)} accessibilityRole="button" accessibilityLabel="Cancelar resposta" hitSlop={10}>
              <Icon name="close" size={16} color={C.text3} />
            </Press>
          </Animated.View>
        )}

        <View style={[styles.composer, { paddingBottom: safeBottom(insets.bottom) + S.xs }]}>
          <Press onPress={pickImage} accessibilityRole="button" accessibilityLabel="Anexar foto" style={styles.tool}>
            <Icon name="plus" size={22} color={C.text2} />
          </Press>
          <View style={styles.inputWrap}>
            <TextInput
              value={text}
              onChangeText={setText}
              onSubmitEditing={() => send()}
              submitBehavior="submit"
              // Web: Enter envia, Shift+Enter quebra linha (como WhatsApp Web e Telegram).
              onKeyPress={(e) => {
                const k = e.nativeEvent as unknown as { key: string; shiftKey?: boolean };
                if (Platform.OS === 'web' && k.key === 'Enter' && !k.shiftKey) {
                  (e as unknown as { preventDefault: () => void }).preventDefault();
                  send();
                }
              }}
              placeholder="Mensagem"
              placeholderTextColor={C.text3}
              returnKeyType="send"
              selectionColor={AREA.community}
              multiline
              style={styles.input}
              accessibilityLabel={`Mensagem para ${meta.name}`}
            />
          </View>
          <Press
            onPress={() => send()}
            disabled={!text.trim()}
            feedback="press"
            accessibilityRole="button"
            accessibilityLabel="Enviar"
            style={[styles.send, { backgroundColor: text.trim() ? AREA.community : C.raised }]}>
            <Icon name="send" size={18} color={text.trim() ? C.onScore : C.text3} />
          </Press>
        </View>
      </KeyboardAvoidingView>

      {sel && (
        <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(150)} style={StyleSheet.absoluteFill}>
          <Press onPress={() => setSel(null)} feedback="none" highlight={false} scaleTo={1} accessibilityLabel="Fechar" style={styles.scrim}>
            <View />
          </Press>
          <Animated.View entering={FadeInDown.duration(220)} style={[styles.sheet, { paddingBottom: safeBottom(insets.bottom) + S.md }]}>
            <View style={[styles.bubble, sel.me ? styles.mine : styles.theirs, { alignSelf: sel.me ? 'flex-end' : 'flex-start', maxWidth: '86%' }]}>
              <T v="callout" tone={sel.me ? 'on' : 1} numberOfLines={4}>
                {sel.text || '📷 Foto'}
              </T>
            </View>
            <View style={styles.emojiRow}>
              {EMOJIS.map((e) => (
                <Press
                  key={e}
                  onPress={() => {
                    s.react(id, sel.id, e);
                    setSel(null);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Reagir com ${e}`}
                  style={[styles.emoji, sel.reactedByMe === e && { backgroundColor: tint(AREA.community, 0.22) }]}>
                  <T v="d4" style={{ fontSize: 26, lineHeight: 32 }}>
                    {e}
                  </T>
                </Press>
              ))}
            </View>
            <Press
              onPress={() => {
                setReply(sel);
                setSel(null);
              }}
              accessibilityRole="button"
              style={styles.action}>
              <T v="callout">Responder</T>
              <Icon name="reply" size={18} color={C.text2} />
            </Press>
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: S.xs, paddingHorizontal: S.sm, paddingBottom: S.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: N[3], backgroundColor: C.bg },
  headerBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  day: { alignSelf: 'center', backgroundColor: C.surface, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginTop: S.lg, marginBottom: S.xs },
  bubble: { paddingHorizontal: 12, paddingTop: 7, paddingBottom: 6, borderRadius: 18 },
  mine: { backgroundColor: C.text },
  theirs: { backgroundColor: C.surface },
  quote: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 6, marginTop: 2 },
  image: { width: 220, height: 220, borderRadius: 14, marginBottom: 4 },
  reactions: { flexDirection: 'row', gap: 4, marginTop: -6, marginHorizontal: 8, backgroundColor: C.raised, borderRadius: 12, paddingHorizontal: 7, paddingVertical: 2, borderWidth: 2, borderColor: C.bg },
  typing: { flexDirection: 'row', gap: 4, alignSelf: 'flex-start', marginTop: S.md, paddingVertical: 12, marginLeft: 38 },
  typingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.text2 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: PAD },
  quick: { backgroundColor: C.surface, borderRadius: 18, paddingHorizontal: 14, minHeight: 36, justifyContent: 'center' },
  replyBar: { flexDirection: 'row', alignItems: 'center', gap: S.md, paddingHorizontal: PAD, paddingVertical: S.sm, backgroundColor: C.surface, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: N[3] },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: S.sm, paddingHorizontal: S.sm, paddingTop: S.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: N[3], backgroundColor: C.bg },
  tool: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  inputWrap: { flex: 1, minHeight: 40, maxHeight: 120, backgroundColor: C.surface, borderRadius: 20, justifyContent: 'center' },
  input: { color: C.text, fontFamily: F.body, fontSize: 16, paddingHorizontal: S.lg, paddingVertical: 9, outlineStyle: 'none' } as never,
  send: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  scrim: { flex: 1, backgroundColor: 'rgba(11,12,15,0.7)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: PAD, gap: S.md },
  emojiRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: C.surface, borderRadius: 28, padding: 6 },
  emoji: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  action: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.surface, borderRadius: R.md, paddingHorizontal: S.lg, minHeight: 52 },
});
