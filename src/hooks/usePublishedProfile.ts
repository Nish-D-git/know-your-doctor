import { useCallback, useEffect, useState } from 'react';
import { PLACEHOLDER_PORTFOLIO } from '@/data/placeholderProfile';
import { fetchPublishedProfile, type PublicProfileResult } from '@/services/publicService';

export function usePublishedProfile() {
  const [state, setState] = useState<PublicProfileResult>({
    data: PLACEHOLDER_PORTFOLIO,
    source: 'placeholder',
    publishedAt: null,
    versionNumber: null,
    error: null,
  });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchPublishedProfile();
      setState(result);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    profile: state.data,
    source: state.source,
    publishedAt: state.publishedAt,
    versionNumber: state.versionNumber,
    error: state.error,
    loading,
    reload: load,
  };
}
