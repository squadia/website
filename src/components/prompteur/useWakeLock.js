import { useEffect } from 'react';

// Garde l'écran allumé tant que le composant est monté. Échec silencieux si le navigateur ne sait
// pas faire ou refuse (économie d'énergie). Le verrou saute quand on quitte l'onglet : on le
// redemande au retour, et à chaque toucher tant qu'on ne l'a pas.
export function useWakeLock() {
  useEffect(() => {
    if (!('wakeLock' in navigator)) return undefined;
    let lock = null;
    let pending = false;
    let active = true;

    const acquire = async () => {
      if (pending || (lock && !lock.released) || document.visibilityState !== 'visible') return;
      pending = true;
      try {
        const acquired = await navigator.wakeLock.request('screen');
        if (active) lock = acquired;
        else acquired.release().catch(() => {});
      } catch { /* sans verrou, le prompteur marche quand même */ }
      pending = false;
    };

    acquire();
    document.addEventListener('visibilitychange', acquire);
    document.addEventListener('pointerup', acquire);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', acquire);
      document.removeEventListener('pointerup', acquire);
      lock?.release().catch(() => {});
    };
  }, []);
}
