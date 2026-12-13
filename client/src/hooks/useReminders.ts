import { useEffect } from 'react';
import { iso } from '../services/dates';
import { useAuth } from './useAuth';
import { useToast } from './useToast';

/** Smart reminders while the app is open: in-app toast, plus a browser notification when permitted. */
export function useReminders() {
  const { settings } = useAuth();
  const toast = useToast();
  useEffect(() => {
    const r = settings?.reminders;
    if (!r?.enabled) return;
    const fire = (msg: string) => {
      toast(msg);
      if ('Notification' in window && Notification.permission === 'granted') new Notification('Fitness Buddy', { body: msg, icon: '/favicon.svg' });
    };
    let lastWater = Date.now();
    const timer = setInterval(() => {
      const now = new Date();
      const hhmm = now.toTimeString().slice(0, 5);
      const once = (key: string, time: string, msg: string) => {
        const k = `fb-reminded-${key}`;
        if (hhmm === time && localStorage.getItem(k) !== iso()) { localStorage.setItem(k, iso()); fire(msg); }
      };
      if (r.workout) once('workout', r.workoutTime, 'Time to move. Your workout is waiting.');
      if (r.sleep) once('sleep', r.sleepTime, 'Wind down for a good night of sleep.');
      if (r.water && Date.now() - lastWater >= r.waterEveryMinutes * 60_000 && now.getHours() >= 8 && now.getHours() < 22) {
        lastWater = Date.now();
        fire('Water break. Have a glass and log it.');
      }
    }, 20_000);
    return () => clearInterval(timer);
  }, [settings, toast]);
}
