import { DestroyRef, effect, inject } from '@angular/core';

/** Le téléphone sait-il garder l'écran allumé ? */
export const canKeepScreenAwake = typeof navigator !== 'undefined' && 'wakeLock' in navigator;

/**
 * Empêche l'écran de se mettre en veille tant que `active()` est vrai.
 * Le navigateur relâche le verrou quand l'application passe en arrière-plan :
 * il est redemandé au retour. À appeler dans le constructeur d'un composant.
 */
export function keepScreenAwake(active: () => boolean): void {
  let wanted = false;
  let lock: WakeLockSentinel | null = null;

  const release = () => {
    lock?.release().catch(() => {});
    lock = null;
  };

  const request = async () => {
    if (!canKeepScreenAwake || !wanted || lock || document.visibilityState !== 'visible') return;
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      sentinel.addEventListener('release', () => {
        if (lock === sentinel) lock = null;
      });
      lock = sentinel;
      if (!wanted) release();
    } catch {
      // Refusé (batterie faible, par exemple) : l'écran se met en veille comme d'habitude.
    }
  };

  const onVisibilityChange = () => void request();
  document.addEventListener('visibilitychange', onVisibilityChange);

  effect(() => {
    wanted = active();
    if (wanted) void request();
    else release();
  });

  inject(DestroyRef).onDestroy(() => {
    wanted = false;
    document.removeEventListener('visibilitychange', onVisibilityChange);
    release();
  });
}
