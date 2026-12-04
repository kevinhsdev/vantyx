import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/broadcast';
import { useStore } from '@/store';
import { C, F, N, PAD, R, S } from '@/theme';
import { Icon, Press, T } from '@/ui';

export default function Chat() {
  const s = useStore();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const list = useRef<FlatList>(null);

  const send = () => {
    if (!text.trim()) return;
    s.sendMessage(text.trim());
    setText('');
    setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
      <FlatList
        ref={list}
        data={s.messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: PAD, gap: S.lg }}
        ListHeaderComponent={
          <T v="cap" tone={3} style={{ textAlign: 'center', marginBottom: S.sm }}>
            Conversa de demonstração. As mensagens não são entregues a ninguém.
          </T>
        }
        renderItem={({ item: m }) => (
          <View style={{ flexDirection: m.me ? 'row-reverse' : 'row', gap: S.sm, alignItems: 'flex-end' }}>
            {!m.me && <Avatar id={m.avatar} size={32} />}
            <View style={{ maxWidth: '78%' }}>
              {!m.me && <T v="foot" tone={3} style={{ marginBottom: 4 }}>{m.author} · {m.time}</T>}
              <View style={[styles.bubble, m.me ? styles.mine : styles.theirs]}>
                <T v="callout" tone={m.me ? 'on' : 1}>{m.text}</T>
              </View>
            </View>
          </View>
        )}
      />
      <View style={[styles.bar, { paddingBottom: insets.bottom + S.sm }]}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          placeholder="Mensagem para Build Masters"
          placeholderTextColor={C.text3}
          returnKeyType="send"
          selectionColor={C.score}
          style={styles.input}
        />
        <Press onPress={send} feedback="press" accessibilityRole="button" accessibilityLabel="Enviar" style={[styles.send, !text.trim() && { backgroundColor: C.raised }]}>
          <Icon name="send" size={18} color={text.trim() ? C.onScore : C.text3} />
        </Press>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: R.md },
  mine: { backgroundColor: C.text, borderBottomRightRadius: 2 },
  theirs: { backgroundColor: C.surface, borderBottomLeftRadius: 2 },
  bar: { flexDirection: 'row', gap: S.sm, paddingHorizontal: PAD, paddingTop: S.sm, borderTopWidth: 1, borderTopColor: N[3], backgroundColor: C.bg },
  input: { flex: 1, minHeight: 44, backgroundColor: C.raised, borderRadius: R.sm, paddingHorizontal: S.lg, color: C.text, fontFamily: F.body, fontSize: 16 },
  send: { width: 44, height: 44, borderRadius: R.sm, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center' },
});
