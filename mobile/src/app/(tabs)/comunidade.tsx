import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Avatar } from '@/broadcast';
import { GROUPS, LESSONS, MODE_TAG, type Post } from '@/data';
import { useStore } from '@/store';
import { AREA, C, F, N, PAD, R, S } from '@/theme';
import { Button, Demo, Icon, Pop, Press, Rolling, Screen, Segmented, T } from '@/ui';

const TABS = ['Feed', 'Grupos'] as const;

function Attachment({ post }: { post: Post }) {
  const s = useStore();
  if (!post.attach) return null;
  if (post.attach.kind === 'room') {
    const room = s.rooms.find((r) => r.id === (post.attach as { roomId: string }).roomId);
    if (!room) return null;
    return (
      <Press onPress={() => router.push(`/sala/${room.id}`)} accessibilityRole="button" accessibilityLabel={`Abrir sala ${room.title}`} style={styles.attach}>
        <View style={styles.attachTag}><T v="d4">{MODE_TAG[room.mode]}</T></View>
        <View style={{ flex: 1 }}>
          <T v="title" numberOfLines={1}>{room.title}</T>
          <T v="foot" tone={2}>{room.when} · {room.filled}/{room.cap} vagas</T>
        </View>
        <Icon name="chevron" size={14} color={N[5]} />
      </Press>
    );
  }
  const lesson = LESSONS.find((l) => l.id === (post.attach as { lessonId: string }).lessonId);
  if (!lesson) return null;
  return (
    <Press onPress={() => router.push(`/aula/${lesson.id}`)} accessibilityRole="button" accessibilityLabel={`Abrir aula ${lesson.title}`} style={styles.attach}>
      <View style={[styles.attachTag, { backgroundColor: C.score }]}><Icon name="play" size={16} color={C.onScore} /></View>
      <View style={{ flex: 1 }}>
        <T v="title" numberOfLines={1}>{lesson.title}</T>
        <T v="foot" tone={2}>Aula · {lesson.trail} · {lesson.min} min</T>
      </View>
      <Icon name="chevron" size={14} color={N[5]} />
    </Press>
  );
}

export default function Comunidade() {
  const s = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Feed');
  const [draft, setDraft] = useState('');

  return (
    <Screen
      title="Comunidade" icon="community" accent={AREA.community}
      right={
        <Press onPress={() => router.push('/chat')} accessibilityRole="button" accessibilityLabel="Abrir chat" style={styles.iconBtn}>
          <Icon name="chat" size={22} />
        </Press>
      }>
      <Segmented items={TABS} value={tab} onChange={setTab} />

      {tab === 'Feed' && (
        <>
          <View style={styles.composer}>
            <Avatar id={s.avatar} size={40} />
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Conte um treino ou chame parceiros"
              placeholderTextColor={C.text3}
              multiline
              maxLength={280}
              selectionColor={C.score}
              style={{ flex: 1, color: C.text, fontFamily: F.body, fontSize: 16, paddingTop: 10, minHeight: 40 }}
            />
            {draft.trim().length > 0 && (
              <Press
                onPress={() => {
                  s.addPost(draft.trim());
                  setDraft('');
                }}
                feedback="success"
                accessibilityRole="button"
                accessibilityLabel="Publicar"
                style={styles.send}>
                <Icon name="send" size={18} color={C.onScore} />
              </Press>
            )}
          </View>

          {s.posts.map((p) => {
            const liked = s.liked.includes(p.id);
            return (
              <View key={p.id} style={styles.post}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
                  <Avatar id={p.avatar} size={40} />
                  <View style={{ flex: 1 }}>
                    <T v="title">{p.author}</T>
                    <T v="foot" tone={3}>{p.time}</T>
                  </View>
                </View>
                <T v="body" style={{ marginTop: S.md }}>{p.text}</T>
                <Attachment post={p} />
                <View style={{ flexDirection: 'row', gap: S.xl, marginTop: S.md }}>
                  <Press onPress={() => s.toggleLike(p.id)} feedback="press" accessibilityRole="button" accessibilityLabel={liked ? 'Descurtir' : 'Curtir'} accessibilityState={{ selected: liked }} style={styles.action}>
                    <Pop on={liked}>
                      <Icon name={liked ? 'heartOn' : 'heart'} size={20} color={liked ? C.score : C.text2} />
                    </Pop>
                    <Rolling value={p.likes + (liked ? 1 : 0)} size={15} color={liked ? C.score : C.text2} family={F.label} />
                  </Press>
                  <Press onPress={() => router.push('/chat')} accessibilityRole="button" accessibilityLabel="Comentar" style={styles.action}>
                    <Icon name="chat" size={20} color={C.text2} />
                    <T v="foot" tone={2} style={{ fontWeight: '600' }}>{p.comments}</T>
                  </Press>
                  <Press accessibilityRole="button" accessibilityLabel="Compartilhar" style={styles.action}>
                    <Icon name="share" size={20} color={C.text2} />
                  </Press>
                </View>
              </View>
            );
          })}
          <Demo>Publicações de demonstração. Curtidas e posts ficam só neste celular.</Demo>
        </>
      )}

      {tab === 'Grupos' && (
        <View style={{ marginTop: S.lg }}>
          {GROUPS.map((g) => {
            const inn = s.groups.includes(g.id);
            return (
              <View key={g.id} style={styles.group}>
                <View style={styles.groupTag}><T v="d3">{g.tag}</T></View>
                <View style={{ flex: 1 }}>
                  <T v="title">{g.name}</T>
                  <T v="foot" tone={2}>{g.about}</T>
                  <T v="cap" tone={3} style={{ marginTop: 2 }}>{(g.members + (inn ? 1 : 0)).toLocaleString('pt-BR')} membros</T>
                </View>
                <Button label={inn ? 'Membro' : 'Entrar'} kind={inn ? 'quiet' : 'secondary'} onPress={() => s.toggleGroup(g.id)} style={{ minHeight: 40, paddingHorizontal: 14 }} />
              </View>
            );
          })}
          <Demo>Comunidades de demonstração.</Demo>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 44, height: 44, borderRadius: R.sm, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  composer: { marginHorizontal: PAD, marginTop: S.lg, flexDirection: 'row', alignItems: 'flex-start', gap: S.md, backgroundColor: C.surface, borderRadius: R.sm, padding: S.md },
  send: { width: 40, height: 40, borderRadius: R.sm, backgroundColor: C.score, alignItems: 'center', justifyContent: 'center' },
  post: { marginHorizontal: PAD, paddingVertical: S.xl, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: N[4] },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, minWidth: 44 },
  attach: { marginTop: S.md, flexDirection: 'row', alignItems: 'center', gap: S.md, backgroundColor: C.surface, borderRadius: R.sm, padding: S.md },
  attachTag: { width: 40, height: 40, borderRadius: R.sm, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  group: { marginHorizontal: PAD, minHeight: 80, flexDirection: 'row', alignItems: 'center', gap: S.md, paddingVertical: S.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: N[4] },
  groupTag: { width: 52, height: 52, borderRadius: R.sm, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
});
