import { router } from 'expo-router';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Image, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Avatar } from '@/broadcast';
import { GROUPS, LESSONS, MODES, MODE_TAG, PLAYERS, type Post } from '@/data';
import { useStore } from '@/store';
import { AREA, C, F, MODE_HUE, N, PAD, R, S, tint } from '@/theme';
import { Button, Demo, Icon, Pop, Press, Rolling, Screen, Segmented, T, haptic, type IconName } from '@/ui';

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


const MAX = 280;
type Picker = 'room' | 'lesson' | 'tag' | null;

// Caixa de publicação: texto, barra de anexos (foto, sala, aula, modo), contador e Publicar.
function Composer() {
  const s = useStore();
  const [draft, setDraft] = useState('');
  const [attach, setAttach] = useState<Post['attach']>();
  const [image, setImage] = useState<string>();
  const [picker, setPicker] = useState<Picker>(null);
  const left = MAX - draft.length;
  const canPost = draft.trim().length > 0 || !!image || !!attach;
  const lessons = LESSONS.filter((l) => l.trail === s.level);
  const rooms = s.rooms.filter((r) => r.state !== 'concluída');

  const pickImage = async () => {
    setPicker(null);
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled && res.assets[0]) setImage(res.assets[0].uri);
  };
  const toggle = (k: Exclude<Picker, null>) => {
    haptic.tap();
    setPicker((x) => (x === k ? null : k));
  };
  const publish = () => {
    s.addPost(draft.trim(), { attach, image });
    setDraft('');
    setAttach(undefined);
    setImage(undefined);
    setPicker(null);
  };

  const tools: { k: Exclude<Picker, null> | 'image'; icon: IconName; label: string; color: string }[] = [
    { k: 'image', icon: 'image', label: 'Foto', color: AREA.community },
    { k: 'room', icon: 'compete', label: 'Sala', color: AREA.compete },
    { k: 'lesson', icon: 'learn', label: 'Aula', color: AREA.learn },
    { k: 'tag', icon: 'tag', label: 'Modo', color: AREA.profile },
  ];
  const room = attach?.kind === 'room' ? s.rooms.find((r) => r.id === attach.roomId) : undefined;
  const lesson = attach?.kind === 'lesson' ? LESSONS.find((l) => l.id === attach.lessonId) : undefined;

  return (
    <View style={styles.composer}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: S.md }}>
        <Avatar id={s.avatar} size={40} />
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Conte um treino ou chame parceiros"
          placeholderTextColor={C.text3}
          multiline
          maxLength={MAX}
          selectionColor={C.score}
          style={styles.input}
        />
      </View>

      {image && (
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(120)} style={{ marginTop: S.md }}>
          <Image source={{ uri: image }} style={styles.preview} accessibilityIgnoresInvertColors />
          <Press onPress={() => setImage(undefined)} accessibilityRole="button" accessibilityLabel="Remover foto" style={styles.remove}>
            <Icon name="close" size={14} />
          </Press>
        </Animated.View>
      )}
      {(room || lesson) && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.chosen}>
          <View style={[styles.attachTag, { backgroundColor: tint(room ? AREA.compete : AREA.learn, 0.18) }]}>
            {room ? <T v="d4" style={{ color: AREA.compete }}>{MODE_TAG[room.mode]}</T> : <Icon name="play" size={14} color={AREA.learn} />}
          </View>
          <View style={{ flex: 1 }}>
            <T v="foot" style={{ fontWeight: '700' }} numberOfLines={1}>{room ? room.title : lesson!.title}</T>
            <T v="cap" tone={3}>{room ? `${room.when} · ${room.filled}/${room.cap} vagas` : `Aula · ${lesson!.min} min`}</T>
          </View>
          <Press onPress={() => setAttach(undefined)} accessibilityRole="button" accessibilityLabel="Remover anexo" style={styles.removeInline}>
            <Icon name="close" size={14} color={C.text2} />
          </Press>
        </Animated.View>
      )}

      {picker && (
        <Animated.View key={picker} entering={FadeIn.duration(180)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: S.sm, paddingTop: S.md }}>
            {picker === 'room' &&
              rooms.map((r) => (
                <Press key={r.id} onPress={() => { setAttach({ kind: 'room', roomId: r.id }); setPicker(null); }} accessibilityRole="button" style={styles.option}>
                  <T v="cap" style={{ color: MODE_HUE[r.mode] ?? C.text, fontWeight: '700' }}>{MODE_TAG[r.mode]}</T>
                  <T v="cap" numberOfLines={1}>{r.title}</T>
                </Press>
              ))}
            {picker === 'lesson' &&
              lessons.map((l) => (
                <Press key={l.id} onPress={() => { setAttach({ kind: 'lesson', lessonId: l.id }); setPicker(null); }} accessibilityRole="button" style={styles.option}>
                  <Icon name="play" size={12} color={AREA.learn} />
                  <T v="cap" numberOfLines={1}>{l.title}</T>
                </Press>
              ))}
            {picker === 'tag' &&
              MODES.map((m) => (
                <Press key={m} onPress={() => { setDraft((d) => `${d}${d && !d.endsWith(' ') ? ' ' : ''}#${m.replace(/ /g, '')} `.slice(0, MAX)); setPicker(null); }} accessibilityRole="button" style={styles.option}>
                  <T v="cap" style={{ color: MODE_HUE[m] ?? C.text, fontWeight: '700' }}>#{m.replace(/ /g, '')}</T>
                </Press>
              ))}
          </ScrollView>
        </Animated.View>
      )}

      <View style={styles.toolbar}>
        {tools.map((tl) => {
          const on = picker === tl.k || (tl.k === 'image' && !!image) || (tl.k === attach?.kind);
          return (
            <Press
              key={tl.k}
              onPress={() => (tl.k === 'image' ? pickImage() : toggle(tl.k))}
              accessibilityRole="button"
              accessibilityLabel={`Anexar ${tl.label.toLowerCase()}`}
              accessibilityState={{ selected: on }}
              style={[styles.tool, on && { backgroundColor: tint(tl.color, 0.18) }]}>
              <Icon name={tl.icon} size={19} color={tl.color} />
            </Press>
          );
        })}
        <View style={{ flex: 1 }} />
        {draft.length > 0 && <T v="cap" style={{ color: left < 20 ? AREA.compete : C.text3, fontVariant: ['tabular-nums'] }}>{left}</T>}
        <Press onPress={publish} disabled={!canPost} feedback="success" accessibilityRole="button" accessibilityLabel="Publicar" style={[styles.publish, !canPost && { opacity: 0.4 }]}>
          <T v="foot" tone="on" style={{ fontWeight: '700' }}>Publicar</T>
          <Icon name="send" size={14} color={C.onScore} />
        </Press>
      </View>
    </View>
  );
}

export default function Comunidade() {
  const s = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Feed');
  return (
    <Screen
      title="Comunidade" icon="community" accent={AREA.community}
      right={
        <Press onPress={() => router.push('/conversas')} accessibilityRole="button" accessibilityLabel="Abrir conversas" style={styles.iconBtn}>
          <Icon name="chat" size={22} />
        </Press>
      }>
      <Segmented items={TABS} value={tab} onChange={setTab} />

      {tab === 'Feed' && (
        <>
          <Composer />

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
                {p.text.length > 0 && <T v="body" style={{ marginTop: S.md }}>{p.text}</T>}
                {p.image && <Image source={{ uri: p.image }} style={[styles.preview, { marginTop: S.md }]} accessibilityIgnoresInvertColors />}
                <Attachment post={p} />
                <View style={{ flexDirection: 'row', gap: S.xl, marginTop: S.md }}>
                  <Press onPress={() => s.toggleLike(p.id)} feedback="press" accessibilityRole="button" accessibilityLabel={liked ? 'Descurtir' : 'Curtir'} accessibilityState={{ selected: liked }} style={styles.action}>
                    <Pop on={liked}>
                      <Icon name={liked ? 'heartOn' : 'heart'} size={20} color={liked ? C.score : C.text2} />
                    </Pop>
                    <Rolling value={p.likes + (liked ? 1 : 0)} size={15} color={liked ? C.score : C.text2} family={F.label} />
                  </Press>
                  <Press onPress={() => router.push('/chat?id=g1')} accessibilityRole="button" accessibilityLabel="Comentar" style={styles.action}>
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
        <Animated.View entering={FadeIn.duration(220)} style={{ marginTop: S.lg }}>
          {/* Seus grupos: como stories, um toque abre a conversa */}
          <T v="d4" style={{ paddingHorizontal: PAD, marginBottom: S.md }} accessibilityRole="header">Seus grupos</T>
          {s.groups.length === 0 ? (
            <T v="foot" tone={3} style={{ paddingHorizontal: PAD }}>Entre num grupo abaixo para ele aparecer aqui.</T>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: PAD, gap: S.lg }}>
              {GROUPS.filter((g) => s.groups.includes(g.id)).map((g) => (
                <Press key={g.id} onPress={() => router.push(`/chat?id=${g.id}`)} accessibilityRole="button" accessibilityLabel={`Abrir conversa de ${g.name}`} highlight={false} style={{ alignItems: 'center', width: 72 }}>
                  <View style={[styles.story, { borderColor: g.hue }]}>
                    <View style={[styles.storyIn, { backgroundColor: tint(g.hue, 0.2) }]}>
                      <T v="d4" style={{ color: g.hue }}>{g.tag}</T>
                    </View>
                    <View style={styles.unread} />
                  </View>
                  <T v="cap" numberOfLines={1} style={{ marginTop: S.xs }}>{g.name}</T>
                </Press>
              ))}
            </ScrollView>
          )}

          <T v="d4" style={{ paddingHorizontal: PAD, marginTop: S.xxl, marginBottom: S.md }} accessibilityRole="header">Descobrir</T>
          <View style={{ gap: S.md }}>
            {GROUPS.map((g, gi) => {
              const inn = s.groups.includes(g.id);
              return (
                <View key={g.id} style={styles.groupCard}>
                  <View style={[styles.groupBanner, { backgroundColor: tint(g.hue, 0.16) }]}>
                    <T style={[styles.watermark, { color: tint(g.hue, 0.2) }]}>{g.tag}</T>
                    <View style={[styles.groupTag, { backgroundColor: tint(g.hue, 0.25) }]}>
                      <T v="d3" style={{ color: g.hue }}>{g.tag}</T>
                    </View>
                    <View style={{ flex: 1 }}>
                      <T v="title">{g.name}</T>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: AREA.community }} />
                        <T v="cap" tone={2}>{g.online} online · {(g.members + (inn ? 1 : 0)).toLocaleString('pt-BR')} membros</T>
                      </View>
                    </View>
                  </View>
                  <View style={{ padding: S.lg, paddingTop: S.md }}>
                    <T v="callout" tone={2}>{g.about}</T>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: S.md, gap: S.sm }}>
                      <View style={{ flexDirection: 'row' }}>
                        {PLAYERS.slice(gi, gi + 3).map((p, i) => (
                          <View key={p.id} style={{ marginLeft: i ? -10 : 0 }}>
                            <Avatar id={p.avatar} size={26} ring={C.surface} />
                          </View>
                        ))}
                      </View>
                      <View style={[styles.modePill, { backgroundColor: tint(MODE_HUE[g.mode] ?? C.text, 0.16) }]}>
                        <T v="cap" style={{ color: MODE_HUE[g.mode] ?? C.text, fontWeight: '700' }}>{g.mode}</T>
                      </View>
                      <View style={{ flex: 1 }} />
                      <Button label={inn ? 'Membro' : 'Entrar'} kind={inn ? 'quiet' : 'secondary'} icon={inn ? 'check' : undefined} onPress={() => s.toggleGroup(g.id)} style={{ minHeight: 38, paddingHorizontal: 14 }} />
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
          <Demo>Comunidades de demonstração.</Demo>
        </Animated.View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 44, height: 44, borderRadius: R.sm, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  composer: { marginHorizontal: PAD, marginTop: S.lg, backgroundColor: C.surface, borderRadius: R.md, padding: S.md },
  input: { flex: 1, color: C.text, fontFamily: F.body, fontSize: 16, paddingTop: 10, minHeight: 56, textAlignVertical: 'top' },
  preview: { width: '100%', aspectRatio: 4 / 3, borderRadius: R.sm, backgroundColor: C.raised },
  remove: { position: 'absolute', top: 8, right: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(11,12,15,0.7)', alignItems: 'center', justifyContent: 'center' },
  chosen: { marginTop: S.md, flexDirection: 'row', alignItems: 'center', gap: S.sm, backgroundColor: C.raised, borderRadius: R.sm, padding: S.sm },
  removeInline: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: 200, paddingHorizontal: 12, minHeight: 34, borderRadius: 17, backgroundColor: C.raised },
  toolbar: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: S.md, paddingTop: S.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: N[4] },
  tool: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  publish: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: S.sm, paddingHorizontal: 14, minHeight: 36, borderRadius: 18, backgroundColor: C.score },
  post: { marginHorizontal: PAD, paddingVertical: S.xl, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: N[4] },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, minWidth: 44 },
  attach: { marginTop: S.md, flexDirection: 'row', alignItems: 'center', gap: S.md, backgroundColor: C.surface, borderRadius: R.sm, padding: S.md },
  attachTag: { width: 40, height: 40, borderRadius: R.sm, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  story: { width: 64, height: 64, borderRadius: 32, borderWidth: 2, padding: 3 },
  storyIn: { flex: 1, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  unread: { position: 'absolute', right: 0, top: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: C.score, borderWidth: 2, borderColor: C.bg },
  groupCard: { marginHorizontal: PAD, backgroundColor: C.surface, borderRadius: R.md, overflow: 'hidden' },
  groupBanner: { flexDirection: 'row', alignItems: 'center', gap: S.md, padding: S.lg, overflow: 'hidden' },
  watermark: { position: 'absolute', right: -4, top: -18, fontFamily: F.display, fontSize: 110, lineHeight: 120 },
  groupTag: { width: 52, height: 52, borderRadius: R.sm, alignItems: 'center', justifyContent: 'center' },
  modePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
});
