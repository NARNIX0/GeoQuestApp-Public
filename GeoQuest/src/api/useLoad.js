import { useState, useEffect } from 'react';
import * as api from './api';

export default function useLoad(endpoint) {
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    api.get(endpoint).then((response) => {
      if (response.isSuccess) {
        setRecords(response.result);
      }
      setIsLoading(false);
    });
  }, [endpoint]);

  return [records, setRecords, isLoading];
}
