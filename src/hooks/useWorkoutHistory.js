import { useEffect, useState } from 'react';

const workoutHistoryKey = 'gym-modo-pro-history-v1';

function hasExerciseLog(log) {
  if (!log) return false;
  if (log.note) return true;
  return Object.values(log.series || {}).some((series) => series.weight || series.reps);
}

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0 min';
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;
  return restMinutes ? `${hours}h ${restMinutes}m` : `${hours}h`;
}

export function useWorkoutHistory() {
  const [sessions, setSessions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(workoutHistoryKey)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(workoutHistoryKey, JSON.stringify(sessions));
  }, [sessions]);

  const saveSession = ({ week, day, progress, logs, startedAt }) => {
    const now = Date.now();
    const completedExercises = day.exercises.filter((exercise) => progress[exercise.id]);
    const loggedExercises = day.exercises.filter((exercise) => hasExerciseLog(logs[exercise.id]));
    const durationSeconds = Math.max(0, Math.round((now - (startedAt || now)) / 1000));

    const session = {
      id: `${day.id}-${now}`,
      date: new Date(now).toISOString(),
      weekId: week.id,
      weekNumber: week.number,
      weekTitle: week.title,
      dayId: day.id,
      dayLabel: day.label,
      dayName: day.name,
      dayTitle: day.title,
      durationSeconds,
      totalExercises: day.exercises.length,
      completedCount: completedExercises.length,
      loggedCount: loggedExercises.length,
      exercises: day.exercises.map((exercise) => ({
        id: exercise.id,
        name: exercise.name,
        completed: Boolean(progress[exercise.id]),
        log: logs[exercise.id] || null,
      })),
    };

    setSessions((current) => [session, ...current]);
    return session;
  };

  const deleteSession = (sessionId) => {
    setSessions((current) => current.filter((session) => session.id !== sessionId));
  };

  return {
    sessions,
    saveSession,
    deleteSession,
  };
}
