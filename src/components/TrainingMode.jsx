import { ArrowLeft, ArrowRight, Check, Dumbbell, Play, Save, TimerReset, X } from 'lucide-react';
import ExerciseLog from './ExerciseLog.jsx';
import ExerciseMedia from './ExerciseMedia.jsx';
import { parseRestDurations } from '../hooks/useRestTimer.js';

function classNames(...items) {
  return items.filter(Boolean).join(' ');
}

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-black/20 p-4">
      <div className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-500">
        <Icon size={14} />
        {label}
      </div>
      <div className="mt-1 text-base font-extrabold text-slate-100">{value || '-'}</div>
    </div>
  );
}

export default function TrainingMode({
  week,
  day,
  progress,
  currentIndex,
  onCurrentIndexChange,
  onExit,
  onToggleExercise,
  onStartRest,
  workoutLogs,
  onUpdateLog,
  onUpdateSeries,
  onClearLog,
  exerciseMedia,
  onSetMedia,
  onClearMedia,
  onFinishSession,
}) {
  const exercises = day.exercises;
  const exercise = exercises[currentIndex] || exercises[0];
  const completed = exercises.filter((item) => progress[item.id]).length;
  const percentage = exercises.length ? Math.round((completed / exercises.length) * 100) : 0;
  const restDurations = parseRestDurations(exercise?.rest);
  const isDone = Boolean(progress[exercise?.id]);
  const canGoBack = currentIndex > 0;
  const canGoNext = currentIndex < exercises.length - 1;

  if (!exercise) return null;

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-ink text-slate-100">
      <div className="min-h-full px-4 pb-28 pt-4 sm:px-6 sm:py-6">
        <div className="mx-auto max-w-4xl">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-mint">Modo entrenamiento</p>
              <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">
                Semana {week.number} · {day.label}
              </h1>
            </div>
            <button
              type="button"
              onClick={onExit}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-slate-700 bg-white/5 text-slate-300 transition hover:border-red-400/40 hover:text-red-300"
              aria-label="Salir del modo entrenamiento"
            >
              <X size={22} />
            </button>
          </div>

          <div className="mb-5 rounded-2xl border border-slate-800 bg-panel p-4 shadow-glow">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-400">{day.title}</div>
                <div className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-600">
                  Ejercicio {currentIndex + 1} de {exercises.length}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-mint">{percentage}%</div>
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-slate-600">Completado</div>
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-mint transition-all" style={{ width: `${percentage}%` }} />
            </div>
          </div>

          <section className="rounded-2xl border border-line bg-gradient-to-br from-panel to-[#182638] p-5 shadow-glow sm:p-7">
            <div className="mb-5">
              <ExerciseMedia
                exercise={exercise}
                media={exerciseMedia[exercise.id]}
                onSetMedia={onSetMedia}
                onClearMedia={onClearMedia}
                variant="hero"
              />
            </div>

            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-3xl font-black leading-tight text-white sm:text-4xl">{exercise.name}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {exercise.tags.map((tag) => (
                    <span key={tag} className="rounded-md border border-mint/20 bg-mint/10 px-2 py-1 text-xs font-bold text-mint">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleExercise(exercise.id)}
                className={classNames(
                  'inline-flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-extrabold transition',
                  isDone
                    ? 'border-mint bg-mint text-slate-950'
                    : 'border-cyan/30 bg-cyan/10 text-cyan hover:bg-cyan/20'
                )}
              >
                <Check size={18} />
                {isDone ? 'Completado' : 'Marcar hecho'}
              </button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Metric icon={Dumbbell} label="Series" value={exercise.sets} />
              <Metric icon={TimerReset} label="Reps" value={exercise.reps} />
              <Metric icon={TimerReset} label="Descanso" value={exercise.rest} />
            </div>

            {exercise.details && <p className="mt-5 text-base font-bold text-slate-300">{exercise.details}</p>}
            {exercise.notes && <p className="mt-4 rounded-lg border border-slate-800 bg-black/20 p-4 text-sm leading-6 text-slate-400">{exercise.notes}</p>}

            <ExerciseLog
              exercise={exercise}
              log={workoutLogs[exercise.id]}
              onUpdateLog={(patch) => onUpdateLog(exercise.id, patch)}
              onUpdateSeries={(seriesId, field, value) => onUpdateSeries(exercise.id, seriesId, field, value)}
              onClearLog={() => onClearLog(exercise.id)}
              defaultOpen
            />

            {restDurations.length > 0 && (
              <div className="mt-6">
                <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-slate-500">Iniciar descanso</p>
                <div className="flex flex-wrap gap-2">
                  {restDurations.map((duration) => (
                    <button
                      key={duration.seconds}
                      type="button"
                      onClick={() => onStartRest(duration, exercise.name)}
                      className="inline-flex items-center gap-2 rounded-lg border border-cyan/30 bg-cyan/10 px-4 py-3 text-sm font-extrabold text-cyan transition hover:border-mint/40 hover:bg-mint/10 hover:text-mint"
                    >
                      <Play size={16} />
                      {duration.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => canGoBack && onCurrentIndexChange(currentIndex - 1)}
              disabled={!canGoBack}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-white/5 px-4 py-4 text-sm font-extrabold text-slate-200 transition hover:border-cyan/40 hover:text-cyan disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ArrowLeft size={18} />
              Anterior
            </button>
            <button
              type="button"
              onClick={() => canGoNext && onCurrentIndexChange(currentIndex + 1)}
              disabled={!canGoNext}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-cyan/30 bg-cyan/10 px-4 py-4 text-sm font-extrabold text-cyan transition hover:border-mint/40 hover:bg-mint/10 hover:text-mint disabled:cursor-not-allowed disabled:opacity-35"
            >
              Siguiente
              <ArrowRight size={18} />
            </button>
          </div>
          <button
            type="button"
            onClick={onFinishSession}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-mint/30 bg-mint/10 px-4 py-4 text-sm font-extrabold text-mint transition hover:bg-mint/20"
          >
            <Save size={18} />
            Finalizar y guardar sesion
          </button>
        </div>
      </div>
    </div>
  );
}
