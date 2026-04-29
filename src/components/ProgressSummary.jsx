import { BadgeCheck, CalendarDays, Dumbbell, Flame } from 'lucide-react';

function classNames(...items) {
  return items.filter(Boolean).join(' ');
}

function ProgressBar({ value, tone = 'mint' }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
      <div
        className={classNames('h-full rounded-full transition-all duration-500', tone === 'cyan' ? 'bg-cyan' : 'bg-mint')}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

function SummaryMetric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-black/20 p-3">
      <div className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-500">
        <Icon size={14} />
        {label}
      </div>
      <div className="mt-1 text-lg font-black text-white">{value}</div>
    </div>
  );
}

export default function ProgressSummary({ summary, selectedWeekSummary, selectedDaySummary }) {
  return (
    <section className="mb-6 rounded-2xl border border-line bg-panel p-5 shadow-glow">
      <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-mint">Progreso total</p>
              <h2 className="mt-1 text-2xl font-black text-white">{summary.planPercent}% del plan</h2>
            </div>
            <div className="text-sm font-bold text-slate-500">
              {summary.completedExercises}/{summary.totalExercises} ejercicios
            </div>
          </div>
          <div className="mt-4">
            <ProgressBar value={summary.planPercent} />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <SummaryMetric icon={CalendarDays} label="Días hechos" value={`${summary.completedDays}/${summary.totalDays}`} />
            <SummaryMetric icon={Dumbbell} label="Ejercicios" value={summary.completedExercises} />
            <SummaryMetric icon={BadgeCheck} label="Semana" value={`${selectedWeekSummary.percent}%`} />
            <SummaryMetric icon={Flame} label="Día actual" value={`${selectedDaySummary.percent}%`} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-black/20 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan">Semana actual</p>
              <p className="mt-1 text-sm font-bold text-slate-400">
                {selectedWeekSummary.completedDays}/{selectedWeekSummary.totalDays} días completados
              </p>
            </div>
            <span className="text-3xl font-black text-cyan">{selectedWeekSummary.percent}%</span>
          </div>
          <div className="mt-4">
            <ProgressBar value={selectedWeekSummary.percent} tone="cyan" />
          </div>
          <div className="mt-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-mint">Día seleccionado</p>
              <p className="mt-1 text-sm font-bold text-slate-400">
                {selectedDaySummary.completedExercises}/{selectedDaySummary.totalExercises} ejercicios
              </p>
            </div>
            <span className="text-3xl font-black text-mint">{selectedDaySummary.percent}%</span>
          </div>
          <div className="mt-4">
            <ProgressBar value={selectedDaySummary.percent} />
          </div>
        </div>
      </div>
    </section>
  );
}
