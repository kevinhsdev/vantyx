import { router } from 'expo-router';

import { Tutorial } from '@/tutorial';

export default function ReverTutorial() {
  return <Tutorial replay onDone={() => router.back()} />;
}
