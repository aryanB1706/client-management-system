import { router, type Href } from 'expo-router';

export function safeBack(fallback: Href = '/(app)') {
  try {
    if (router.canGoBack()) {
      router.back();
      return;
    }
  } catch {
    // Some web contexts cannot evaluate canGoBack reliably.
  }

  router.replace(fallback);
}
