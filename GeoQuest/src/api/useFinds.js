import { useCallback, useState } from 'react';

import { API_KEY } from './constants';
import useLoad from './useLoad';

const PLACEHOLDER_EVENT_ID = 1;

export default function useFinds() {
  const [reloadToken, setReloadToken] = useState(0);
  const endpoint = `/finds/events/${PLACEHOLDER_EVENT_ID}?key=${API_KEY}&reload=${reloadToken}`;
  const [finds, , isLoading, , error] = useLoad(endpoint);

  const reload = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  return [finds, isLoading, reload, error];
}
