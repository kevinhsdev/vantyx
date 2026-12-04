import { BarlowCondensed_700Bold, BarlowCondensed_800ExtraBold_Italic, BarlowCondensed_900Black_Italic, useFonts } from '@expo-google-fonts/barlow-condensed';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ReduceMotion, ReducedMotionConfig } from 'react-native-reanimated';

import { StoreProvider, useStore } from '@/store';
import { C, N } from '@/theme';

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: C.bg, card: C.bg, text: C.text, border: N[4], primary: C.score },
};

function Nav() {
  const { onboarded, settings } = useStore();
  const header = {
    headerStyle: { backgroundColor: C.bg },
    headerTintColor: C.text,
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal' as const,
    headerTitleStyle: { fontWeight: '600' as const },
    contentStyle: { backgroundColor: C.bg },
    // Mesma entrada deslizada nos dois sistemas e voltar arrastando de qualquer ponto da tela.
    animation: 'ios_from_right' as const,
    fullScreenGestureEnabled: true,
  };
  return (
    <>
      {/* "Reduzir animações" nas configurações vale para todo o app, além da opção do sistema. */}
      <ReducedMotionConfig mode={settings.reduceMotion ? ReduceMotion.Always : ReduceMotion.System} />
      <Stack screenOptions={header}>
        <Stack.Protected guard={!onboarded}>
          <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="aula/[id]" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
          <Stack.Screen name="nivel" options={{ headerShown: false, presentation: 'transparentModal', animation: 'fade' }} />
          <Stack.Screen name="sala/[id]" options={{ title: 'Sala' }} />
          <Stack.Screen name="criar-sala" options={{ title: 'Criar sala', presentation: 'modal' }} />
          <Stack.Screen name="campeonato/[id]" options={{ title: 'Campeonato' }} />
          <Stack.Screen name="jogador/[id]" options={{ title: 'Jogador' }} />
          <Stack.Screen name="conversas" options={{ title: 'Conversas' }} />
          <Stack.Screen name="chat" options={{ headerShown: false }} />
          <Stack.Screen name="configuracoes" options={{ title: 'Configurações' }} />
        <Stack.Screen name="rever-tutorial" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
          <Stack.Screen name="rankings" options={{ title: 'Rankings' }} />
          <Stack.Screen name="editar-perfil" options={{ title: 'Editar perfil', presentation: 'modal' }} />
          <Stack.Screen name="planos" options={{ title: 'Planos', presentation: 'modal' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({ BarlowCondensed_700Bold, BarlowCondensed_800ExtraBold_Italic, BarlowCondensed_900Black_Italic });
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);
  if (!loaded) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: C.bg }}>
      <ThemeProvider value={theme}>
        <StoreProvider>
          <StatusBar style="light" />
          <Nav />
        </StoreProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
