import { useCallback, useEffect, useRef, useState } from 'react';

// Compte à rebours 3-2-1. run() rend une promesse : true à la fin, false si annulé.
export function useCountdown() {
  const [value, setValue] = useState(0);
  const current = useRef(null);

  const cancel = useCallback(() => {
    if (!current.current) return;
    clearInterval(current.current.timer);
    current.current.resolve(false);
    current.current = null;
    setValue(0);
  }, []);

  const run = useCallback((from = 3) => {
    cancel();
    return new Promise((resolve) => {
      let left = from;
      setValue(left);
      const timer = setInterval(() => {
        left -= 1;
        setValue(left);
        if (left > 0) return;
        clearInterval(timer);
        current.current = null;
        resolve(true);
      }, 1000);
      current.current = { timer, resolve };
    });
  }, [cancel]);

  useEffect(() => cancel, [cancel]);

  return { value, run, cancel };
}
