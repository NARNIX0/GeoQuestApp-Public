import { useState, useEffect, useCallback } from 'react';
import * as api from './api';

export default function useLoad(endpoint) {
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadRecords = useCallback(() => {
    if (!endpoint) return;
    setIsLoading(true);
    setError(null);
    api.get(endpoint).then((response) => {
      if (response.isSuccess) {
        setRecords(
          Array.isArray(response.result)
            ? response.result
            : response.result?.value ?? []
        );
      } else {
        setRecords([]);
        setError(response.message);
      }
      setIsLoading(false);
    });
  }, [endpoint]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  return [records, setRecords, isLoading, loadRecords, error];
}
