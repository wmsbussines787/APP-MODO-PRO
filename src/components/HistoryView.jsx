import { CalendarDays, Clock3, Dumbbell, Trash2, X } from 'lucide-react';
import { formatDuration } from '../hooks/useWorkoutHistory.js';

function formatDate(value) {
  return new Intl.DateTimeFormat('es', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function logSummary(log) {
  if (!log) return '';
  const series = Object.entries(log.series || {})
    .map(([, value]) => [value.weight, value.reps].filter(Boolean).join(' x '))
    .filter(Boolean);
  return [series.join(' · '), log.note].filter(Boolean).join(' | ');
}

export default function HistoryView({ sessions, onClose, onDeleteSession }) {
  return (
    <div className="fixed inset-0 z-[60] bg-black/80 p-3 text-slate-100 backdrop-blur sm:p-6">
      <div className="mx-auto flex max-h-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-ink shadow-[0_24px_90px_rgba(0,0,0,.65)]">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 p-4 sm:p-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-mint">Historial</p>
            <h2 className="mt-1 text-2xl font-black text-white">Sesiones guardadas</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-11 w-11 place-items-center rounded-lg border border-slate-700 bg-white/5 text-slate-300 transition hover:border-red-400/40 hover:text-red-300"
            aria-label="Cerrar historial"
          >
            <X size={22} />
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-5">
          {sessions.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-panel p-8 text-center">
              <CalendarDays className="mx-auto text-cyan" size={34} />
              <p className="mt-4 text-lg font-extrabold text-white">Todavia no hay sesiones guardadas</p>
              <p className="mt-2 text-sm text-slate-500">Cuando termines un dia, guarda la sesion para verla aqui.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {sessions.map((session) => (
                <article key={session.id} className="rounded-2xl border border-slate-800 bg-panel p-4 shadow-glow">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-black text-white">
                        Semana {session.weekNumber} · {session.dayLabel} · {session.dayName}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs font-bold text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={14} />
                          {formatDate(session.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3 size={14} />
                          {formatDuration(session.durationSeconds)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Dumbbell size={14} />
                          {session.completedCount}/{session.totalExercises} completados
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteSession(session.id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-xs font-extrabold text-red-300 transition hover:bg-red-400/15"
                    >
                      <Trash2 size={15} />
                      Borrar
                    </button>
                  </div>

                  <details className="mt-4 rounded-lg border border-slate-800 bg-black/20 p-3">
                    <summary className="cursor-pointer text-sm font-extrabold text-cyan">Ver detalle</summary>
                    <div className="mt-3 grid gap-2">
                      {session.exercises
                        .filter((exercise) => exercise.completed || exercise.log)
                        .map((exercise) => (
                          <div key={exercise.id} className="rounded-lg border border-slate-800 bg-black/20 p-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-white">{exercise.name}</span>
                              {exercise.completed && (
                                <span className="rounded-full border border-mint/25 bg-mint/10 px-2 py-1 text-[0.65rem] font-extrabold text-mint">
                                  Completado
                                </span>
                              )}
                            </div>
                            {logSummary(exercise.log) && <p className="mt-2 text-sm text-slate-400">{logSummary(exercise.log)}</p>}
                          </div>
                        ))}
                    </div>
                  </details>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
