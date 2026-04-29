import { useEffect, useMemo, useState } from 'react';

function clampSeconds(value) {
  return Math.max(0, Number.isFinite(value) ? value : 0);
}

export function parseRestDurations(rest = '') {
  const matches = String(rest).match(/\d{1,2}:\d{2}/g) || [];
  const durations = matches
    .map((time) => {
      const [minutes, seconds] = time.split(':').map(Number);
      return {
        label: time,
        seconds: minutes * 60 + seconds,
      };
    })
    .filter((duration) => duration.seconds > 0);

  return Array.from(new Map(durations.map((duration) => [duration.seconds, duration])).values());
}

export function formatTimer(seconds) {
  const safeSeconds = clampSeconds(seconds);
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

export function useRestTimer() {
  const [timer, setTimer] = useState(null);

  useEffect(() => {
    if (!timer?.isRunning || timer.remaining <= 0) return undefined;

    const interval = window.setInterval(() => {
      setTimer((current) => {
        if (!current?.isRunning) return current;
        const remaining = clampSeconds(current.remaining - 1);
        return {
          ...current,
          remaining,
          isRunning: remaining > 0,
          finished: remaining === 0,
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timer?.isRunning, timer?.remaining]);

  useEffect(() => {
    if (!timer?.finished) return;
    document.title = 'Descanso terminado - Gym Modo Pro';
    const timeout = window.setTimeout(() => {
      document.title = 'Gym Modo Pro';
    }, 2500);
    return () => window.clearTimeout(timeout);
  }, [timer?.finished]);

  const actions = useMemo(
    () => ({
      start(duration, exerciseName) {
        setTimer({
          exerciseName,
          duration: duration.seconds,
          label: duration.label,
          remaining: duration.seconds,
          isRunning: true,
          finished: false,
        });
      },
      pause() {
        setTimer((current) => (current ? { ...current, isRunning: false } : current));
      },
      resume() {
        setTimer((current) =>
          current && current.remaining > 0 ? { ...current, isRunning: true, finished: false } : current
        );
      },
      reset() {
        setTimer((current) =>
          current
            ? {
                ...current,
                remaining: current.duration,
                isRunning: true,
                finished: false,
              }
            : current
        );
      },
      close() {
        setTimer(null);
        document.title = 'Gym Modo Pro';
      },
    }),
    []
  );

  return [timer, actions];
}
