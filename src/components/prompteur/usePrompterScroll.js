import { useCallback, useEffect, useRef, useState } from 'react';

// Première ligne du texte à 18 % du haut de la bande : le regard reste près de la caméra
const READING_LINE = 0.18;

// Moteur de défilement. La position est une fraction du texte (0 à 1), pas des pixels :
// changer la taille de police en cours de lecture ne fait pas perdre sa place.
export function usePrompterScroll({ words, wpm }) {
  const bandRef = useRef(null);
  const textRef = useRef(null);
  const progress = useRef(0);
  const [playing, setPlaying] = useState(false);

  const draw = useCallback(() => {
    if (!bandRef.current || !textRef.current) return;
    const y = bandRef.current.clientHeight * READING_LINE - progress.current * textRef.current.offsetHeight;
    textRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
  }, []);

  const seek = useCallback((value) => {
    progress.current = Math.min(1, Math.max(0, value));
    draw();
  }, [draw]);

  useEffect(() => {
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(bandRef.current);
    observer.observe(textRef.current);
    return () => observer.disconnect();
  }, [draw]);

  useEffect(() => {
    if (!playing) return undefined;
    const duration = (Math.max(1, words) / wpm) * 60000;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      // Borné : pas de saut dans le texte après un passage en arrière-plan
      const elapsed = Math.min(100, Math.max(0, now - last));
      last = now;
      seek(progress.current + elapsed / duration);
      if (progress.current >= 1) setPlaying(false);
      else frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, words, wpm, seek]);

  const play = useCallback(() => {
    if (progress.current >= 1) seek(0);
    setPlaying(true);
  }, [seek]);
  const pause = useCallback(() => setPlaying(false), []);
  const reset = useCallback(() => { setPlaying(false); seek(0); }, [seek]);
  const atStart = useCallback(() => progress.current <= 0 || progress.current >= 1, []);

  // Glisser le doigt sur la bande : avancer ou reculer dans le texte
  const drag = useRef(null);
  const dragHandlers = {
    onPointerDown: (e) => {
      drag.current = { y: e.clientY, from: progress.current };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e) => {
      if (!drag.current) return;
      const moved = e.clientY - drag.current.y;
      if (Math.abs(moved) < 6) return;
      setPlaying(false);
      seek(drag.current.from - moved / textRef.current.offsetHeight);
    },
    onPointerUp: () => { drag.current = null; },
    onPointerCancel: () => { drag.current = null; },
  };

  return { bandRef, textRef, playing, play, pause, reset, atStart, dragHandlers };
}
