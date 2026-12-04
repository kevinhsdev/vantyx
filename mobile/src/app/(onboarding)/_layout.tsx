import { Stack } from 'expo-router';

import { C } from '@/theme';

export const unstable_settings = { initialRouteName: 'bem-vindo' };

export default function OnboardingLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }} />;
}
