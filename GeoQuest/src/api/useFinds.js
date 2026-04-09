import { useCallback, useState } from 'react';

import { API_KEY, STORAGE_KEYS } from './constants';
import useLoad from './useLoad';
import { useStore } from './useStore';

export default function useFinds() {
  const [selectedEvent] = useStore(STORAGE_KEYS.CURRENT_EVENT);
  const [reloadToken, setReloadToken] = useState(0);
  const eventId = selectedEvent?.EventID ?? null;
  const endpoint = eventId ? `/finds/events/${eventId}?key=${API_KEY}&reload=${reloadToken}` : null;// null endpoint stops use load firing before an event is selected
  const [finds, , isLoading, , error] = useLoad(endpoint);

  const reload = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  return [finds, isLoading, reload, error];
}
