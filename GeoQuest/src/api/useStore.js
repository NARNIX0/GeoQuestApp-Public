import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export function useStore(storageKey) {
  const [value, setValueState] = useState(undefined);
  const storageKeyRef = useRef(storageKey);

  const loadValue = useCallback(() => {
    let cancelled = false;

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (cancelled) return;
        if (raw === null) {
          setValueState(undefined);
          return;
        }
        try {
          setValueState(JSON.parse(raw));
        } catch {
          setValueState(raw);
        }
      } catch {
        if (!cancelled) {
          setValueState(undefined);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  useEffect(() => {
    if (storageKeyRef.current !== storageKey) {
      storageKeyRef.current = storageKey;
      setValueState(undefined);
    }

    const cleanup = loadValue();
    return cleanup;
  }, [storageKey, loadValue]);

  useFocusEffect(
    useCallback(() => {
      const cleanup = loadValue();
      return cleanup;
    }, [loadValue])
  );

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
