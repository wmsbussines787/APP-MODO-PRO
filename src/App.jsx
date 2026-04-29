import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BadgeCheck,
  CalendarDays,
  Check,
  Clock3,
  Dumbbell,
  Flame,
  History,
  Play,
  Save,
  Search,
  Sparkles,
  TimerReset,
} from 'lucide-react';
import RestTimer from './components/RestTimer.jsx';
import ExerciseLog from './components/ExerciseLog.jsx';
import ExerciseMedia from './components/ExerciseMedia.jsx';
import HistoryView from './components/HistoryView.jsx';
import InstallPrompt from './components/InstallPrompt.jsx';
import ProgressSummary from './components/ProgressSummary.jsx';
import TrainingMode from './components/TrainingMode.jsx';
import workouts from './data/workouts.json';
import { parseRestDurations, useRestTimer } from './hooks/useRestTimer.js';
import { useExerciseMedia } from './hooks/useExerciseMedia.js';
import { useWorkoutHistory } from './hooks/useWorkoutHistory.js';
import { useWorkoutLogs } from './hooks/useWorkoutLogs.js';

const progressKey = 'gym-modo-pro-progress-v1';

function useLocalProgress() {
  const [progress, setProgress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(progressKey)) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(progressKey, JSON.stringify(progress));
  }, [progress]);

  const toggle = (id) => {
    setProgress((current) => ({ ...current, [id]: !current[id] }));
  };

  return [progress, toggle];
}

function classNames(...items) {
  return items.filter(Boolean).join(' ');
}

function StatCard({ icon: Icon, value, label }) {
  return (
    <div className="rounded-lg border border-cyan/15 bg-white/[0.035] p-4">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-cyan/10 text-cyan">
          <Icon size={20} />
        </span>
        <div>
          <div className="text-xl font-extrabold text-white">{value}</div>
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{label}</div>
        </div>
      </div>
    </div>
  );
}

function WeekTabs({ weeks, selectedWeek, onSelect, weekProgress }) {
  return (
    <div className="sticky top-0 z-40 border-b border-slate-800 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl overflow-x-auto">
        {weeks.map((week, index) => (
          <button
            key={week.id}
            type="button"
            onClick={() => onSelect(index)}
            className={classNames(
              'min-w-32 flex-1 border-b-2 px-5 py-4 text-sm font-extrabold transition',
              selectedWeek === index
                ? 'border-mint bg-mint/10 text-mint'
                : 'border-transparent text-slate-500 hover:bg-cyan/5 hover:text-cyan'
            )}
          >
            <span className="block">Semana {week.number}</span>
            <span className="mt-1 block text-[0.65rem] font-bold opacity-75">{weekProgress[index]?.percent || 0}%</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function DayTabs({ days, selectedDay, onSelect, dayProgress }) {
  return (
    <div className="overflow-x-auto border-b border-slate-800 bg-[#111118]">
      <div className="mx-auto flex max-w-7xl">
        {days.map((day, index) => {
          const currentProgress = dayProgress[index] || {};
          const isComplete = currentProgress.isComplete;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => onSelect(index)}
              className={classNames(
                'min-w-32 flex-1 border-b-[3px] px-4 py-4 text-center transition',
                selectedDay === index
                  ? 'border-cyan bg-cyan/10 text-cyan'
                  : isComplete
                    ? 'border-mint/70 bg-mint/5 text-mint hover:bg-mint/10'
                    : 'border-transparent text-slate-600 hover:bg-cyan/5 hover:text-cyan'
              )}
            >
              <span className="block text-base font-extrabold">{day.label}</span>
              <span className="block text-[0.68rem] font-bold">{day.name}</span>
              {!day.isRest && <span className="mt-1 block text-[0.65rem] font-black">{currentProgress.percent || 0}%</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WarmupGrid({ warmups }) {
  if (!warmups.length) return null;
  return (
    <section>
      <h3 className="mb-4 border-l-4 border-cyan pl-3 text-sm font-extrabold uppercase tracking-[0.22em] text-cyan">
        Calentamiento
      </h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {warmups.map((warmup, index) => (
          <div key={`${warmup.name}-${index}`} className="rounded-lg border border-slate-800 bg-panel p-4">
            <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-cyan/10 text-cyan">
              <Activity size={22} />
            </div>
            <div className="text-sm font-extrabold text-white">{warmup.name}</div>
            <div className="mt-1 text-sm font-bold text-mint">{warmup.reps}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ExerciseCard({
  exercise,
  done,
  onToggle,
  onStartRest,
  log,
  onUpdateLog,
  onUpdateSeries,
  onClearLog,
  media,
  onSetMedia,
  onClearMedia,
}) {
  const restDurations = parseRestDurations(exercise.rest);

  return (
    <article className="rounded-lg border border-slate-800 bg-panel p-4 shadow-glow">
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={onToggle}
          className={classNames(
            'mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-lg border transition',
            done ? 'border-mint bg-mint text-slate-950' : 'border-cyan/30 bg-cyan/10 text-cyan'
          )}
          aria-label={done ? 'Completado' : 'Marcar completado'}
        >
          {done ? <Check size={20} /> : <Dumbbell size={20} />}
        </button>
        <div className="min-w-0 flex-1">
          <ExerciseMedia exercise={exercise} media={media} onSetMedia={onSetMedia} onClearMedia={onClearMedia} />
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-base font-extrabold text-white">{exercise.name}</h4>
            {exercise.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-md border border-mint/20 bg-mint/10 px-2 py-1 text-[0.68rem] font-bold text-mint">
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Metric icon={Dumbbell} label="Series" value={exercise.sets} />
            <Metric icon={TimerReset} label="Reps" value={exercise.reps} />
            <Metric icon={Clock3} label="Descanso" value={exercise.rest} />
          </div>
          {exercise.details && <p className="mt-4 text-sm font-semibold text-slate-400">{exercise.details}</p>}
          {exercise.notes && <p className="mt-3 text-sm leading-6 text-slate-500">{exercise.notes}</p>}
          {restDurations.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500">Timer</span>
              {restDurations.map((duration) => (
                <button
                  key={duration.seconds}
                  type="button"
                  onClick={() => onStartRest(duration, exercise.name)}
                  className="inline-flex items-center gap-2 rounded-lg border border-cyan/25 bg-cyan/10 px-3 py-2 text-xs font-extrabold text-cyan transition hover:border-mint/35 hover:bg-mint/10 hover:text-mint"
                >
                  <Play size={14} />
                  {duration.label}
                </button>
              ))}
            </div>
          )}
          <ExerciseLog
            exercise={exercise}
            log={log}
            onUpdateLog={(patch) => onUpdateLog(exercise.id, patch)}
            onUpdateSeries={(seriesId, field, value) => onUpdateSeries(exercise.id, seriesId, field, value)}
            onClearLog={() => onClearLog(exercise.id)}
          />
        </div>
      </div>
    </article>
  );
}

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-black/20 p-3">
      <div className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-500">
        <Icon size={14} />
        {label}
      </div>
      <div className="mt-1 text-sm font-extrabold text-slate-100">{value || '-'}</div>
    </div>
  );
}

function RestDay({ day }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-panel p-8 text-center shadow-glow">
      <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-mint/10 text-mint">
        <Sparkles size={30} />
      </div>
      <h2 className="text-2xl font-extrabold text-white">{day.title}</h2>
      <p className="mx-auto mt-3 max-w-2xl leading-7 text-slate-400">{day.subtitle}</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-4">
        <StatCard icon={Clock3} value="Agua" label="Hidratación" />
        <StatCard icon={Flame} value="Food" label="Nutrición" />
        <StatCard icon={Activity} value="Move" label="Movilidad" />
        <StatCard icon={BadgeCheck} value="Sleep" label="Sueño" />
      </div>
    </section>
  );
}

function getDayProgress(day, progress) {
  if (day.isRest || day.exercises.length === 0) {
    return {
      totalExercises: 0,
      completedExercises: 0,
      percent: 0,
      isComplete: false,
    };
  }
  const completedExercises = day.exercises.filter((exercise) => progress[exercise.id]).length;
  const percent = Math.round((completedExercises / day.exercises.length) * 100);
  return {
    totalExercises: day.exercises.length,
    completedExercises,
    percent,
    isComplete: completedExercises === day.exercises.length,
  };
}

function getProgressSummary(weeks, progress) {
  const weekSummaries = weeks.map((week) => {
    const daySummaries = week.days.map((day) => getDayProgress(day, progress));
    const trainingDays = week.days.filter((day) => !day.isRest);
    const totalExercises = daySummaries.reduce((sum, day) => sum + day.totalExercises, 0);
    const completedExercises = daySummaries.reduce((sum, day) => sum + day.completedExercises, 0);
    const completedDays = daySummaries.filter((day) => day.isComplete).length;
    return {
      weekId: week.id,
      daySummaries,
      totalDays: trainingDays.length,
      completedDays,
      totalExercises,
      completedExercises,
      percent: totalExercises ? Math.round((completedExercises / totalExercises) * 100) : 0,
    };
  });

  const totalExercises = weekSummaries.reduce((sum, week) => sum + week.totalExercises, 0);
  const completedExercises = weekSummaries.reduce((sum, week) => sum + week.completedExercises, 0);
  const totalDays = weekSummaries.reduce((sum, week) => sum + week.totalDays, 0);
  const completedDays = weekSummaries.reduce((sum, week) => sum + week.completedDays, 0);

  return {
    weekSummaries,
    totalExercises,
    completedExercises,
    totalDays,
    completedDays,
    planPercent: totalExercises ? Math.round((completedExercises / totalExercises) * 100) : 0,
  };
}

function DayView({
  week,
  day,
  progress,
  toggleProgress,
  search,
  onStartRest,
  onStartTraining,
  workoutLogs,
  onUpdateLog,
  onUpdateSeries,
  onClearLog,
  onSaveSession,
  exerciseMedia,
  onSetMedia,
  onClearMedia,
}) {
  const exercises = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return day.exercises;
    return day.exercises.filter((exercise) =>
      [exercise.name, exercise.tags.join(' '), exercise.muscles.join(' ')].join(' ').toLowerCase().includes(query)
    );
  }, [day.exercises, search]);

  const completed = day.exercises.filter((exercise) => progress[exercise.id]).length;

  if (day.isRest) return <RestDay day={day} />;

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-line bg-gradient-to-br from-panel to-[#1a2535] p-6 shadow-glow">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-cyan">Semana {week.number}</p>
            <h2 className="mt-2 text-3xl font-extrabold text-white">{day.title}</h2>
            <p className="mt-2 text-slate-400">{day.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {day.badges.map((badge) => (
              <span key={badge} className="rounded-full border border-mint/25 bg-mint/10 px-3 py-2 text-xs font-bold text-mint">
                {badge}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <StatCard icon={Dumbbell} value={day.exercises.length} label="Ejercicios" />
          <StatCard icon={BadgeCheck} value={`${completed}/${day.exercises.length}`} label="Completados" />
          <StatCard icon={Flame} value="Alto" label="Intensidad" />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onStartTraining}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-mint/30 bg-mint/10 px-4 py-4 text-sm font-extrabold text-mint transition hover:bg-mint/20 sm:w-auto"
          >
            <Play size={18} />
            Modo entrenamiento
          </button>
          <button
            type="button"
            onClick={onSaveSession}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-cyan/30 bg-cyan/10 px-4 py-4 text-sm font-extrabold text-cyan transition hover:bg-cyan/20 sm:w-auto"
          >
            <Save size={18} />
            Guardar sesion
          </button>
        </div>
      </section>

      <WarmupGrid warmups={day.warmups} />

      <section>
        <h3 className="mb-4 border-l-4 border-cyan pl-3 text-sm font-extrabold uppercase tracking-[0.22em] text-cyan">
          Entrenamiento de fuerza
        </h3>
        <div className="grid gap-4">
          {exercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              done={Boolean(progress[exercise.id])}
              onToggle={() => toggleProgress(exercise.id)}
              onStartRest={onStartRest}
              log={workoutLogs[exercise.id]}
              onUpdateLog={onUpdateLog}
              onUpdateSeries={onUpdateSeries}
              onClearLog={onClearLog}
              media={exerciseMedia[exercise.id]}
              onSetMedia={onSetMedia}
              onClearMedia={onClearMedia}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const weeks = workouts;
  const [selectedWeek, setSelectedWeek] = useState(0);
  const [selectedDay, setSelectedDay] = useState(0);
  const [search, setSearch] = useState('');
  const [isTrainingMode, setIsTrainingMode] = useState(false);
  const [trainingIndex, setTrainingIndex] = useState(0);
  const [dayStartedAt, setDayStartedAt] = useState(() => Date.now());
  const [trainingStartedAt, setTrainingStartedAt] = useState(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [sessionMessage, setSessionMessage] = useState('');
  const [progress, toggleProgress] = useLocalProgress();
  const [timer, timerActions] = useRestTimer();
  const exerciseMediaActions = useExerciseMedia();
  const workoutLogActions = useWorkoutLogs();
  const historyActions = useWorkoutHistory();

  const week = weeks[selectedWeek];
  const day = week?.days[selectedDay] || week?.days[0];

  const saveCurrentSession = (startedAt = dayStartedAt) => {
    if (!week || !day || day.isRest) return;
    const session = historyActions.saveSession({
      week,
      day,
      progress,
      logs: workoutLogActions.logs,
      startedAt,
    });
    setSessionMessage(`Sesion guardada: Semana ${session.weekNumber} · ${session.dayLabel}`);
    window.setTimeout(() => setSessionMessage(''), 2600);
  };

  const totals = useMemo(() => {
    const exercises = weeks.flatMap((item) => item.days.flatMap((currentDay) => currentDay.exercises));
    return {
      weeks: weeks.length,
      days: weeks.reduce((sum, item) => sum + item.days.filter((currentDay) => !currentDay.isRest).length, 0),
      exercises: exercises.length,
      completed: exercises.filter((exercise) => progress[exercise.id]).length,
    };
  }, [weeks, progress]);

  const progressSummary = useMemo(() => getProgressSummary(weeks, progress), [weeks, progress]);
  const selectedWeekSummary = progressSummary.weekSummaries[selectedWeek] || {
    daySummaries: [],
    totalDays: 0,
    completedDays: 0,
    totalExercises: 0,
    completedExercises: 0,
    percent: 0,
  };
  const selectedDaySummary = selectedWeekSummary.daySummaries[selectedDay] || {
    totalExercises: 0,
    completedExercises: 0,
    percent: 0,
    isComplete: false,
  };

  if (!weeks.length) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink text-white">
        <div className="rounded-2xl border border-slate-800 bg-panel p-8 text-center shadow-glow">
          <Dumbbell className="mx-auto text-cyan" size={36} />
          <p className="mt-4 font-extrabold">Cargando Gym Modo Pro...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-ink text-slate-100">
      <header className="border-b border-line bg-gradient-to-br from-[#070a11] via-[#101827] to-[#0f2c35] px-5 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.28em] text-mint">Gym Modo Pro</p>
              <h1 className="mt-2 text-4xl font-black tracking-tight text-white sm:text-5xl">Plan de 4 Semanas</h1>
              <p className="mt-3 max-w-2xl text-slate-400">Rutinas integradas en una web app instalable.</p>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-lg border border-cyan/30 bg-cyan/10 px-4 py-3 text-sm font-extrabold text-cyan transition hover:bg-cyan/20"
              >
                <History size={18} />
                Historial
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard icon={CalendarDays} value={totals.weeks} label="Semanas" />
              <StatCard icon={Activity} value={totals.days} label="Días" />
              <StatCard icon={Dumbbell} value={totals.exercises} label="Ejercicios" />
              <StatCard icon={BadgeCheck} value={totals.completed} label="Hechos" />
            </div>
          </div>
        </div>
      </header>

      <WeekTabs
        weeks={weeks}
        selectedWeek={selectedWeek}
        weekProgress={progressSummary.weekSummaries}
        onSelect={(index) => {
          setSelectedWeek(index);
          setSelectedDay(0);
          setSearch('');
          setIsTrainingMode(false);
          setTrainingIndex(0);
          setDayStartedAt(Date.now());
          setTrainingStartedAt(null);
        }}
      />

      {week && (
        <>
          <DayTabs
            days={week.days}
            selectedDay={selectedDay}
            dayProgress={selectedWeekSummary.daySummaries}
            onSelect={(index) => {
              setSelectedDay(index);
              setIsTrainingMode(false);
              setTrainingIndex(0);
              setDayStartedAt(Date.now());
              setTrainingStartedAt(null);
            }}
          />
          <div className="mx-auto max-w-7xl px-5 py-6">
            <ProgressSummary
              summary={progressSummary}
              selectedWeekSummary={selectedWeekSummary}
              selectedDaySummary={selectedDaySummary}
            />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-white">{week.title}</h2>
                <p className="text-sm text-slate-500">{week.subtitle}</p>
              </div>
              <label className="relative block w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-panel py-3 pl-10 pr-4 text-sm font-semibold text-white outline-none transition placeholder:text-slate-600 focus:border-cyan"
                  placeholder="Buscar ejercicio o músculo"
                />
              </label>
            </div>
            {day && (
              <DayView
                week={week}
                day={day}
                progress={progress}
                toggleProgress={toggleProgress}
                search={search}
                onStartRest={timerActions.start}
                workoutLogs={workoutLogActions.logs}
                onUpdateLog={workoutLogActions.updateExerciseLog}
                onUpdateSeries={workoutLogActions.updateSeriesLog}
                onClearLog={workoutLogActions.clearExerciseLog}
                exerciseMedia={exerciseMediaActions.media}
                onSetMedia={exerciseMediaActions.setExerciseMedia}
                onClearMedia={exerciseMediaActions.clearExerciseMedia}
                onSaveSession={() => saveCurrentSession(dayStartedAt)}
                onStartTraining={() => {
                  setTrainingIndex(0);
                  setTrainingStartedAt(Date.now());
                  setIsTrainingMode(true);
                }}
              />
            )}
          </div>
        </>
      )}
      {isTrainingMode && week && day && !day.isRest && (
        <TrainingMode
          week={week}
          day={day}
          progress={progress}
          currentIndex={trainingIndex}
          onCurrentIndexChange={setTrainingIndex}
          onExit={() => setIsTrainingMode(false)}
          onToggleExercise={toggleProgress}
          onStartRest={timerActions.start}
          workoutLogs={workoutLogActions.logs}
          onUpdateLog={workoutLogActions.updateExerciseLog}
          onUpdateSeries={workoutLogActions.updateSeriesLog}
          onClearLog={workoutLogActions.clearExerciseLog}
          exerciseMedia={exerciseMediaActions.media}
          onSetMedia={exerciseMediaActions.setExerciseMedia}
          onClearMedia={exerciseMediaActions.clearExerciseMedia}
          onFinishSession={() => {
            saveCurrentSession(trainingStartedAt || dayStartedAt);
            setIsTrainingMode(false);
            setTrainingStartedAt(null);
          }}
        />
      )}
      {isHistoryOpen && (
        <HistoryView
          sessions={historyActions.sessions}
          onClose={() => setIsHistoryOpen(false)}
          onDeleteSession={historyActions.deleteSession}
        />
      )}
      {sessionMessage && (
        <div className="fixed right-4 top-4 z-[70] rounded-lg border border-mint/25 bg-[#071014] px-4 py-3 text-sm font-extrabold text-mint shadow-glow">
          {sessionMessage}
        </div>
      )}
      <InstallPrompt />
      <RestTimer timer={timer} actions={timerActions} />
    </main>
  );
}
