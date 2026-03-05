import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

export function useStore(storageKey) {
  const [value, setValueState] = useState(undefined);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (cancelled || raw === null) return;
        try {
          setValueState(JSON.parse(raw));
        } catch {
          setValueState(raw);
        }
      } catch {
        
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  const setValue = useCallback(
    (update) => {
      setValueState((prev) => {
        const next = typeof update === 'function' ? update(prev) : update;
        const payload =
          next === undefined ? 'null' : JSON.stringify(next);
        AsyncStorage.setItem(storageKey, payload);
        return next;
      });
    },
    [storageKey]
  );

  return [value, setValue];
}
