import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Diagram } from '@/broadcast';
import { LESSONS } from '@/data';
import { useStore } from '@/store';
import { C, N, PAD, S, safeTop, safeBottom } from '@/theme';
import { Button, Icon, Press, T, haptic } from '@/ui';

export default function Aula() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = LESSONS.find((l) => l.id === id) ?? LESSONS[0];
  const s = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const list = useRef<FlatList>(null);
  const [page, setPage] = useState(0);
  const pages = lesson.steps.length + 1;
  const last = page === pages - 1;
  const done = s.done.includes(lesson.id);

  const go = (i: number) => {
    list.current?.scrollToIndex({ index: i, animated: true });
    setPage(i);
    haptic.tap();
  };

  const finish = () => {
    const { leveled } = s.completeLesson(lesson.id);
    if (leveled) router.replace('/nivel');
    else {
      haptic.success();
      router.back();
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: safeTop(insets.top) + S.sm }}>
      <View style={{ paddingHorizontal: PAD, flexDirection: 'row', alignItems: 'center', gap: S.md }}>
        <Press onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Fechar aula" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -10 }}>
          <Icon name="close" size={22} color={C.text2} />
        </Press>
        <View style={{ flex: 1, flexDirection: 'row', gap: 4 }} accessibilityLabel={`Passo ${page + 1} de ${pages}`}>
          {Array.from({ length: pages }, (_, i) => (
            <View key={i} style={{ flex: 1, height: 3, backgroundColor: i <= page ? (i === pages - 1 ? C.score : C.text) : N[4] }} />
          ))}
        </View>
        <T v="foot" tone={3} style={{ fontVariant: ['tabular-nums'], minWidth: 30, textAlign: 'right' }}>{page + 1}/{pages}</T>
      </View>

      <FlatList
        ref={list}
        data={[...lesson.steps.map((st) => ({ ...st, challenge: false })), { title: 'Desafio prático', body: lesson.challenge, diagram: lesson.steps[0].diagram, challenge: true }]}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item, index }) => (
          <ScrollView style={{ width }} contentContainerStyle={{ paddingBottom: S.xxxl }}>
            <View style={{ marginTop: S.xl }}>
              <Diagram kind={item.diagram} height={item.challenge ? 140 : 220} />
            </View>
            <View style={{ paddingHorizontal: PAD, marginTop: S.xxl }}>
              <T v="d2" tone={item.challenge ? 'score' : 1} accessibilityRole="header">{index === 0 ? lesson.title : item.title}</T>
              {index === 0 && <T v="title" tone={2} style={{ marginTop: S.md }}>{item.title}</T>}
              <T v="body" tone={2} style={{ marginTop: S.md, maxWidth: 520 }}>{item.body}</T>
              {item.challenge && done && (
                <T v="foot" tone={3} style={{ marginTop: S.lg }}>Você já concluiu esta aula. O desafio continua valendo como treino.</T>
              )}
            </View>
          </ScrollView>
        )}
      />

      <View style={{ paddingHorizontal: PAD, paddingBottom: safeBottom(insets.bottom) + S.sm, paddingTop: S.md, gap: S.sm, borderTopWidth: 1, borderTopColor: N[3] }}>
        {last ? (
          <>
            {!done && <Button label={`Concluir aula · +${lesson.xp} XP`} onPress={finish} />}
            <Button
              label="Testar numa sala"
              kind={done ? 'primary' : 'secondary'}
              icon="versus"
              onPress={() => {
                router.back();
                router.push('/competitivo');
              }}
            />
          </>
        ) : (
          <View style={{ flexDirection: 'row', gap: S.sm }}>
            {page > 0 && <Button label="Voltar" kind="quiet" onPress={() => go(page - 1)} style={{ flex: 1 }} />}
            <Button label={page === pages - 2 ? 'Ir para o desafio' : 'Próximo'} onPress={() => go(page + 1)} style={{ flex: 2 }} />
          </View>
        )}
      </View>
    </View>
  );
}
