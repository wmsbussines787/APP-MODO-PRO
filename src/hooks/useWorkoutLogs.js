import { useEffect, useState } from 'react';

const workoutLogsKey = 'gym-modo-pro-workout-logs-v1';

export function getSeriesSchema(exercise) {
  const sets = Number.parseInt(exercise?.sets, 10);
  if (sets >= 4) {
    return [
      { id: 'warmup', label: 'Calentamiento' },
      { id: 'approach', label: 'Aproximacion' },
      { id: 'topSet', label: 'Top Set' },
      { id: 'backOff', label: 'Back Off' },
    ];
  }

  return [
    { id: 'warmup', label: 'Calentamiento' },
    { id: 'effective', label: 'Serie efectiva' },
    { id: 'lastSet', label: 'Ultima serie' },
  ];
}

export function useWorkoutLogs() {
  const [logs, setLogs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(workoutLogsKey)) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(workoutLogsKey, JSON.stringify(logs));
  }, [logs]);

  const updateExerciseLog = (exerciseId, patch) => {
    setLogs((current) => ({
      ...current,
      [exerciseId]: {
        ...(current[exerciseId] || {}),
        ...patch,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const updateSeriesLog = (exerciseId, seriesId, field, value) => {
    setLogs((current) => {
      const currentLog = current[exerciseId] || {};
      return {
        ...current,
        [exerciseId]: {
          ...currentLog,
          series: {
            ...(currentLog.series || {}),
            [seriesId]: {
              ...(currentLog.series?.[seriesId] || {}),
              [field]: value,
            },
          },
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const clearExerciseLog = (exerciseId) => {
    setLogs((current) => {
      const next = { ...current };
      delete next[exerciseId];
      return next;
    });
  };

  return {
    logs,
    updateExerciseLog,
    updateSeriesLog,
    clearExerciseLog,
  };
}
