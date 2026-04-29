import { Eraser, NotebookPen } from 'lucide-react';
import { getSeriesSchema } from '../hooks/useWorkoutLogs.js';

function Field({ label, value, onChange, placeholder, inputMode = 'decimal' }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-slate-500">{label}</span>
      <input
        value={value || ''}
        onChange={(event) => onChange(event.target.value)}
        inputMode={inputMode}
        className="w-full rounded-lg border border-slate-800 bg-black/20 px-3 py-2 text-sm font-bold text-white outline-none transition placeholder:text-slate-700 focus:border-cyan"
        placeholder={placeholder}
      />
    </label>
  );
}

export default function ExerciseLog({
  exercise,
  log,
  onUpdateSeries,
  onUpdateLog,
  onClearLog,
  defaultOpen = false,
}) {
  const series = getSeriesSchema(exercise);
  const hasLog =
    Boolean(log?.note) ||
    series.some((item) => Boolean(log?.series?.[item.id]?.weight) || Boolean(log?.series?.[item.id]?.reps));

  return (
    <details className="mt-4 rounded-lg border border-slate-800 bg-black/20 p-4" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-sm font-extrabold text-white">
          <NotebookPen size={17} className="text-cyan" />
          Registro de carga
        </span>
        {hasLog && <span className="rounded-full border border-mint/25 bg-mint/10 px-2 py-1 text-[0.65rem] font-extrabold text-mint">Guardado</span>}
      </summary>

      <div className="mt-4 grid gap-3">
        {series.map((item) => {
          const seriesLog = log?.series?.[item.id] || {};
          return (
            <div key={item.id} className="rounded-lg border border-slate-800 bg-panel/70 p-3">
              <div className="mb-3 text-xs font-extrabold uppercase tracking-[0.16em] text-cyan">{item.label}</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Peso"
                  value={seriesLog.weight}
                  onChange={(value) => onUpdateSeries(item.id, 'weight', value)}
                  placeholder="Ej. 80 lb"
                />
                <Field
                  label="Reps reales"
                  value={seriesLog.reps}
                  onChange={(value) => onUpdateSeries(item.id, 'reps', value)}
                  placeholder="Ej. 10"
                  inputMode="numeric"
                />
              </div>
            </div>
          );
        })}
      </div>

      <label className="mt-3 block">
        <span className="mb-1 block text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-slate-500">Nota breve</span>
        <textarea
          value={log?.note || ''}
          onChange={(event) => onUpdateLog({ note: event.target.value })}
          rows={3}
          className="w-full resize-none rounded-lg border border-slate-800 bg-black/20 px-3 py-2 text-sm font-semibold text-white outline-none transition placeholder:text-slate-700 focus:border-cyan"
          placeholder="Ej. Subir peso la proxima vez, buena tecnica, fallo en ultima serie..."
        />
      </label>

      {hasLog && (
        <button
          type="button"
          onClick={onClearLog}
          className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-xs font-extrabold text-red-300 transition hover:bg-red-400/15"
        >
          <Eraser size={15} />
          Borrar registro
        </button>
      )}
    </details>
  );
}
