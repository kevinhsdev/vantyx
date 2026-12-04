import { router } from 'expo-router';

import { useStore } from '@/store';
import { Tutorial } from '@/tutorial';

export default function Inicio() {
  const { set } = useStore();
  return (
    <Tutorial
      onDone={() => {
        set({ onboarded: true });
        router.replace('/');
      }}
    />
  );
}
