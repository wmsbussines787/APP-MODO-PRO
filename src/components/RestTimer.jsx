import { Pause, Play, RotateCcw, X } from 'lucide-react';
import { formatTimer } from '../hooks/useRestTimer.js';

function classNames(...items) {
  return items.filter(Boolean).join(' ');
}

export default function RestTimer({ timer, actions }) {
  if (!timer) return null;

  const progress = timer.duration > 0 ? ((timer.duration - timer.remaining) / timer.duration) * 100 : 0;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-3 sm:px-5 sm:pb-5">
      <div
        className={classNames(
          'mx-auto max-w-3xl overflow-hidden rounded-2xl border bg-[#071014]/95 shadow-[0_24px_80px_rgba(0,0,0,.55)] backdrop-blur',
          timer.finished ? 'border-mint' : 'border-cyan/35'
        )}
      >
        <div className="h-1 bg-slate-800">
          <div
            className={classNames('h-full transition-all duration-500', timer.finished ? 'bg-mint' : 'bg-cyan')}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-slate-500">
              {timer.finished ? 'Descanso terminado' : 'Descanso activo'}
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <span className={classNames('text-4xl font-black tabular-nums', timer.finished ? 'text-mint' : 'text-white')}>
                {formatTimer(timer.remaining)}
              </span>
              <span className="max-w-64 truncate text-sm font-bold text-slate-400">{timer.exerciseName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {timer.isRunning ? (
              <button
                type="button"
                onClick={actions.pause}
                className="grid h-11 w-11 place-items-center rounded-lg border border-cyan/30 bg-cyan/10 text-cyan transition hover:bg-cyan/20"
                aria-label="Pausar descanso"
              >
                <Pause size={20} />
              </button>
            ) : (
              <button
                type="button"
                onClick={actions.resume}
                className="grid h-11 w-11 place-items-center rounded-lg border border-mint/30 bg-mint/10 text-mint transition hover:bg-mint/20"
                aria-label="Continuar descanso"
              >
                <Play size={20} />
              </button>
            )}
            <button
              type="button"
              onClick={actions.reset}
              className="grid h-11 w-11 place-items-center rounded-lg border border-slate-700 bg-white/5 text-slate-300 transition hover:border-cyan/40 hover:text-cyan"
              aria-label="Reiniciar descanso"
            >
              <RotateCcw size={19} />
            </button>
            <button
              type="button"
              onClick={actions.close}
              className="grid h-11 w-11 place-items-center rounded-lg border border-slate-700 bg-white/5 text-slate-300 transition hover:border-red-400/40 hover:text-red-300"
              aria-label="Cerrar descanso"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
