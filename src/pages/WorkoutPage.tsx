import { useEffect, useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Dumbbell,
  Check,
  Timer,
  X,
  History,
  HeartPulse,
  BedDouble,
  RotateCcw,
  Trophy,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  WORKOUT_SPLIT,
  CARDIO_OPTIONS,
  REP_RANGE,
  SETS_PER_EXERCISE,
  WORKOUT_STORAGE_KEY,
  emptySets,
  weekdayIndex,
  currentWeekDates,
  lastPerformance,
  type CardioOption,
  type DayLog,
  type SetLog,
  type WorkoutLogs,
} from '@/types/workout'

const REST_PRESETS = [60, 90, 120, 180]

function loadLogs(): WorkoutLogs {
  try {
    const raw = localStorage.getItem(WORKOUT_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as WorkoutLogs) : {}
  } catch {
    return {}
  }
}

function formatSeconds(total: number) {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function WorkoutPage() {
  const todayIdx = weekdayIndex()
  const weekDates = useMemo(() => currentWeekDates(), [])
  const [selectedIdx, setSelectedIdx] = useState(todayIdx)
  const [logs, setLogs] = useState<WorkoutLogs>(loadLogs)

  // Descanso entre séries
  const [restPreset, setRestPreset] = useState(120)
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    try {
      localStorage.setItem(WORKOUT_STORAGE_KEY, JSON.stringify(logs))
    } catch (e) {
      console.error('Erro ao salvar treinos', e)
    }
  }, [logs])

  useEffect(() => {
    if (!restEndsAt) return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [restEndsAt])

  const restRemaining = restEndsAt ? Math.max(0, Math.ceil((restEndsAt - now) / 1000)) : 0

  useEffect(() => {
    if (restEndsAt && restRemaining === 0) {
      if ('vibrate' in navigator) navigator.vibrate?.([200, 100, 200])
      setRestEndsAt(null)
    }
  }, [restEndsAt, restRemaining])

  const day = WORKOUT_SPLIT[selectedIdx]
  const dateKey = weekDates[selectedIdx]
  const dayLog: DayLog = logs[dateKey] ?? { sets: {}, cardio: null }
  const isRest = day.exercises.length === 0

  const updateDayLog = (updater: (log: DayLog) => DayLog) => {
    setLogs((prev) => {
      const current = prev[dateKey] ?? { sets: {}, cardio: null }
      return { ...prev, [dateKey]: updater(current) }
    })
  }

  const updateSet = (exerciseId: string, setIdx: number, patch: Partial<SetLog>) => {
    updateDayLog((log) => {
      const sets = [...(log.sets[exerciseId] ?? emptySets())]
      sets[setIdx] = { ...sets[setIdx], ...patch }
      return { ...log, sets: { ...log.sets, [exerciseId]: sets } }
    })
  }

  const toggleSetDone = (exerciseId: string, setIdx: number) => {
    const sets = dayLog.sets[exerciseId] ?? emptySets()
    const willBeDone = !sets[setIdx].done
    updateSet(exerciseId, setIdx, { done: willBeDone })
    if (willBeDone) {
      setNow(Date.now())
      setRestEndsAt(Date.now() + restPreset * 1000)
    }
  }

  const setCardio = (option: CardioOption) => {
    updateDayLog((log) => ({ ...log, cardio: log.cardio === option ? null : option }))
  }

  const resetDay = () => {
    if (!window.confirm(`Limpar os registros de ${day.weekday}?`)) return
    setLogs((prev) => {
      const next = { ...prev }
      delete next[dateKey]
      return next
    })
  }

  const countDone = (idx: number) => {
    const d = WORKOUT_SPLIT[idx]
    const log = logs[weekDates[idx]]
    if (!log) return 0
    return d.exercises.reduce(
      (acc, ex) => acc + (log.sets[ex.id]?.filter((s) => s.done).length ?? 0),
      0,
    )
  }

  const totalSets = day.exercises.length * SETS_PER_EXERCISE
  const doneSets = countDone(selectedIdx)
  const progress = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0

  const trainingDays = WORKOUT_SPLIT.map((d, i) => ({ d, i })).filter(
    ({ d }) => d.exercises.length > 0,
  )
  const completedWorkouts = trainingDays.filter(
    ({ d, i }) => countDone(i) === d.exercises.length * SETS_PER_EXERCISE,
  ).length
  const cardioThisWeek = weekDates.filter((dk) => logs[dk]?.cardio).length

  return (
    <div className="space-y-6 pb-24">
      {/* Cabeçalho */}
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-7 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-[0.18em] uppercase bg-indigo-600 text-white">
              <Dumbbell className="h-3 w-3" /> A estrutura
            </span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-black tracking-tight uppercase text-foreground">
              Divisão de treino
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              5 treinos · 2 descansos · {SETS_PER_EXERCISE} séries × {REP_RANGE.min}-{REP_RANGE.max}{' '}
              repetições
            </p>
          </div>
          <div className="flex gap-3">
            <Stat label="Treinos na semana" value={`${completedWorkouts}/${trainingDays.length}`} />
            <Stat label="Cardios na semana" value={`${cardioThisWeek}`} />
          </div>
        </div>
      </section>

      {/* Semana */}
      <section className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {WORKOUT_SPLIT.map((d, i) => {
          const total = d.exercises.length * SETS_PER_EXERCISE
          const done = countDone(i)
          const complete = total > 0 && done === total
          const off = total === 0
          return (
            <button
              key={d.key}
              type="button"
              onClick={() => setSelectedIdx(i)}
              className={cn(
                'rounded-xl border px-1 py-3 flex flex-col items-center gap-1.5 transition-all',
                i === selectedIdx
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 shadow-sm'
                  : 'border-border bg-card hover:border-indigo-300',
              )}
            >
              <span
                className={cn(
                  'font-mono text-[11px] sm:text-xs font-semibold',
                  off ? 'text-muted-foreground' : 'text-indigo-600 dark:text-indigo-400',
                )}
              >
                {d.short}
              </span>
              <span
                className={cn(
                  'text-[9px] sm:text-[10px] font-bold tracking-wider px-1.5 sm:px-2 py-0.5 rounded-full border',
                  off ? 'text-muted-foreground border-border' : 'text-foreground border-foreground/30',
                  complete && 'bg-emerald-500 text-white border-emerald-500',
                )}
              >
                {complete ? <Check className="h-3 w-3" /> : d.tag}
              </span>
              {i === todayIdx && (
                <span className="text-[9px] font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                  Hoje
                </span>
              )}
            </button>
          )
        })}
      </section>

      {/* Dia selecionado */}
      <section className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-[0.18em] uppercase bg-indigo-600 text-white">
                {day.weekday}
              </span>
              <h2 className="mt-2 text-4xl sm:text-5xl font-black uppercase tracking-tight text-foreground leading-none">
                {day.title}
              </h2>
              <p className="text-muted-foreground mt-1">
                {day.subtitle} ·{' '}
                {format(parseISO(dateKey), "d 'de' MMMM", { locale: ptBR })}
              </p>
            </div>
            {!isRest && (
              <button
                type="button"
                onClick={resetDay}
                className="text-xs text-muted-foreground hover:text-destructive inline-flex items-center gap-1"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Limpar
              </button>
            )}
          </div>

          {!isRest && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                <span>
                  {doneSets}/{totalSets} séries
                </span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    progress === 100 ? 'bg-emerald-500' : 'bg-indigo-600',
                  )}
                  style={{ width: `${progress}%` }}
                />
              </div>
              {progress === 100 && (
                <p className="mt-3 text-sm font-semibold text-emerald-600 inline-flex items-center gap-1.5">
                  <Trophy className="h-4 w-4" /> Treino concluído. Agora o cardio.
                </p>
              )}
            </div>
          )}
        </div>

        {isRest ? (
          <div className="p-8 text-center text-muted-foreground">
            <BedDouble className="h-10 w-10 mx-auto mb-3 opacity-60" />
            <p className="font-semibold text-foreground">Dia de descanso</p>
            <p className="text-sm mt-1">
              Recuperação também é treino. Se quiser, encaixe aqui a opção 02 de cardio.
            </p>
          </div>
        ) : (
          <ol className="divide-y divide-border">
            {day.exercises.map((ex, exIdx) => {
              const sets = dayLog.sets[ex.id] ?? emptySets()
              const last = lastPerformance(logs, ex.id, dateKey)
              const allDone = sets.every((s) => s.done)
              return (
                <li key={ex.id} className="p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-sm text-indigo-600 dark:text-indigo-400 pt-0.5 w-6 shrink-0">
                      {String(exIdx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <h3
                          className={cn(
                            'font-semibold text-foreground leading-snug',
                            allDone && 'text-muted-foreground line-through',
                          )}
                        >
                          {ex.name}
                        </h3>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground shrink-0 pt-1">
                          {ex.muscle}
                        </span>
                      </div>
                      {last && (
                        <p className="text-xs text-muted-foreground mt-0.5 inline-flex items-center gap-1">
                          <History className="h-3 w-3" />
                          Última ({format(parseISO(last.date), 'dd/MM')}):{' '}
                          {last.sets.map((s) => `${s.weight || '–'}kg×${s.reps || '–'}`).join(' · ')}
                        </p>
                      )}

                      <div className="mt-3 space-y-2">
                        {sets.map((s, setIdx) => (
                          <div key={setIdx} className="flex items-center gap-2">
                            <span className="font-mono text-xs text-muted-foreground w-7 shrink-0">
                              S{setIdx + 1}
                            </span>
                            <NumberField
                              value={s.weight}
                              placeholder={last?.sets[setIdx]?.weight || 'kg'}
                              suffix="kg"
                              step="0.5"
                              onChange={(v) => updateSet(ex.id, setIdx, { weight: v })}
                            />
                            <NumberField
                              value={s.reps}
                              placeholder={`${REP_RANGE.min}-${REP_RANGE.max}`}
                              suffix="rep"
                              step="1"
                              onChange={(v) => updateSet(ex.id, setIdx, { reps: v })}
                            />
                            <button
                              type="button"
                              aria-label={s.done ? 'Desmarcar série' : 'Concluir série'}
                              onClick={() => toggleSetDone(ex.id, setIdx)}
                              className={cn(
                                'h-9 w-9 shrink-0 rounded-lg border flex items-center justify-center transition-colors',
                                s.done
                                  ? 'bg-emerald-500 border-emerald-500 text-white'
                                  : 'border-border hover:border-emerald-500 text-muted-foreground',
                              )}
                            >
                              <Check className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                        {sets.some(
                          (s) => s.done && s.reps !== '' && Number(s.reps) >= REP_RANGE.max,
                        ) && (
                          <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                            Bateu {REP_RANGE.max} reps — suba a carga na próxima sessão.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </section>

      {/* Cardio */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-[0.18em] uppercase bg-indigo-600 text-white">
            <HeartPulse className="h-3 w-3" /> Complemento
          </span>
        </div>
        <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-foreground">Cardio</h2>
        <p className="text-sm text-muted-foreground">Escolha uma opção e marque quando fizer.</p>

        <div className="mt-4 grid sm:grid-cols-2 gap-3">
          {(Object.keys(CARDIO_OPTIONS) as CardioOption[]).map((key) => {
            const opt = CARDIO_OPTIONS[key]
            const active = dayLog.cardio === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCardio(key)}
                className={cn(
                  'text-left rounded-xl border p-5 transition-all',
                  active
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                    : 'border-border hover:border-indigo-300',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
                    {opt.label}
                  </span>
                  <span
                    className={cn(
                      'h-6 w-6 rounded-full border flex items-center justify-center',
                      active ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-border',
                    )}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                  </span>
                </div>
                <p className="mt-2 text-3xl font-black text-foreground">{opt.duration}</p>
                <p className="font-semibold text-foreground">{opt.activity}</p>
                <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground mt-1">
                  {opt.frequency}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      {/* Timer de descanso */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md">
        <div
          className={cn(
            'rounded-2xl border shadow-lg backdrop-blur px-4 py-3 flex items-center gap-3',
            restEndsAt
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-card/95 border-border text-foreground',
          )}
        >
          <Timer className="h-5 w-5 shrink-0" />
          {restEndsAt ? (
            <>
              <div className="flex-1">
                <p className="text-[11px] uppercase tracking-widest opacity-80">Descanso</p>
                <p className="text-2xl font-black font-mono leading-none">
                  {formatSeconds(restRemaining)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRestEndsAt((t) => (t ? t + 30_000 : t))}
                className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25"
              >
                +30s
              </button>
              <button
                type="button"
                aria-label="Parar descanso"
                onClick={() => setRestEndsAt(null)}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <span className="text-xs text-muted-foreground flex-1">Descanso ao concluir série</span>
              <div className="flex gap-1">
                {REST_PRESETS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setRestPreset(sec)}
                    className={cn(
                      'text-xs font-mono px-2 py-1 rounded-md border',
                      restPreset === sec
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-border text-muted-foreground',
                    )}
                  >
                    {formatSeconds(sec)}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background/60 px-4 py-2.5 min-w-[7rem]">
      <p className="text-2xl font-black text-foreground leading-none">{value}</p>
      <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">{label}</p>
    </div>
  )
}

function NumberField({
  value,
  placeholder,
  suffix,
  step,
  onChange,
}: {
  value: string
  placeholder: string
  suffix: string
  step: string
  onChange: (v: string) => void
}) {
  return (
    <label className="relative flex-1 min-w-0">
      <input
        type="number"
        inputMode="decimal"
        min="0"
        step={step}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-9 rounded-lg border border-border bg-background pl-2.5 pr-9 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
      />
      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-muted-foreground pointer-events-none">
        {suffix}
      </span>
    </label>
  )
}
