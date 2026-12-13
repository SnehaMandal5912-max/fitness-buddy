import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useToast } from './useToast';
import type { Day } from '../types';
import { dayOf } from '../services/stats';
import { iso } from '../services/dates';

/** Loads a GET endpoint with loading and error state. */
export function useData<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const reload = useCallback(() => {
    setError('');
    api.get<T>(url).then(setData).catch((e) => setError(e.message));
  }, [url]);
  useEffect(reload, [reload]);
  return { data, setData, error, reload };
}

/** Daily log with optimistic updates for habits, water, steps and so on. */
export function useDays() {
  const { data, setData, error, reload } = useData<{ days: Day[] }>('/days');
  const toast = useToast();
  const days = data?.days ?? [];
  const today = dayOf(days, iso());
  const update = async (patch: Partial<Day>, date = iso()) => {
    const cur = dayOf(days, date);
    const put = (d: Day) => setData((prev) => ({ days: [...(prev?.days ?? []).filter((x) => x.date !== date), d] }));
    put({ ...cur, ...patch, habits: { ...cur.habits, ...patch.habits } });
    try {
      put((await api.patch<{ day: Day }>(`/days/${date}`, patch)).day);
    } catch (e: any) {
      toast(e.message, 'error');
      reload();
    }
  };
  return { days, today, update, loading: !data && !error, error, reload };
}
