import { useEffect, useState } from 'react';

const exerciseMediaKey = 'gym-modo-pro-exercise-media-v1';

export function useExerciseMedia() {
  const [media, setMedia] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(exerciseMediaKey)) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(exerciseMediaKey, JSON.stringify(media));
  }, [media]);

  const setExerciseMedia = (exerciseId, mediaData) => {
    setMedia((current) => ({
      ...current,
      [exerciseId]: {
        ...mediaData,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const clearExerciseMedia = (exerciseId) => {
    setMedia((current) => {
      const next = { ...current };
      delete next[exerciseId];
      return next;
    });
  };

  return {
    media,
    setExerciseMedia,
    clearExerciseMedia,
  };
}
