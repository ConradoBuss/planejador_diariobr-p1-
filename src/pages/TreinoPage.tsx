/* Treino - divisão semanal, registro de séries, timer de descanso e cardio */
import { useEffect, useMemo, useState } from 'react'
import { addDays, format, startOfWeek } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Check,
  Dumbbell,
  HeartPulse,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react'
import { useWorkout } from '@/hooks/use-workout'
import {
  CARDIO_OPTIONS,
  DEFAULT_RANGE,
  ISOLATED_RANGE,
  type RepRange,
  SETS_PER_EXERCISE,
  WORKOUT_PLAN,
  type CardioOption,
  type WorkoutDay,
  emptySets,
  progressionHint,
  sanitizeRange,
  suggestedRanges,
} from '@/types/workout'
import { getTodayKey } from '@/types/planner'

const REST_PRESETS = [90, 120, 150, 180]

function dateForWeekday(weekday: number): string {
  // semana começando na segunda
  const monday = startOfWeek(new Date(), { weekStartsOn: 1 })
  const offset = weekday === 0 ? 6 : weekday - 1
  return format(addDays(monday, offset), 'yyyy-MM-dd')
}

function formatClock(total: number): string {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function parseNum(value: string): number | null {
  if (value.trim() === '') return null
  const n = Number(value.replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? n : null
}

export default function TreinoPage() {
  const {
    data,
    updateSet,
    setCardio,
    setFinished,
    resetSession,
    setCardioOption,
    setRestSeconds,
    getLastSets,
    getRange,
    setRange,
    setAllRanges,
  } = useWorkout()
  const [editingRange, setEditingRange] = useState<string | null>(null)

  const todayKey = getTodayKey()
  const [selectedWeekday, setSelectedWeekday] = useState<number>(new Date().getDay())
  const day = WORKOUT_PLAN.find((d) => d.weekday === selectedWeekday) ?? WORKOUT_PLAN[0]
  const dayDate = dateForWeekday(selectedWeekday)
  const isFuture = dayDate > todayKey
  const session = data.sessions[dayDate]

  // ---------- timer de descanso ----------
  const [restLeft, setRestLeft] = useState<number | null>(null)
  const [restPaused, setRestPaused] = useState(false)

  useEffect(() => {
    if (restLeft === null || restPaused) return
    if (restLeft <= 0) {
      try {
        navigator.vibrate?.([200, 100, 200])
      } catch {
        /* sem suporte */
      }
      const t = setTimeout(() => setRestLeft(null), 1500)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setRestLeft((v) => (v === null ? null : v - 1)), 1000)
    return () => clearTimeout(t)
  }, [restLeft, restPaused])

  const startRest = () => {
    setRestPaused(false)
    setRestLeft(data.restSeconds)
  }

  // ---------- resumo semanal ----------
  const weekStats = useMemo(() => {
    let trainings = 0
    let cardioSessions = 0
    let cardioMinutes = 0
    for (const d of WORKOUT_PLAN) {
      const s = data.sessions[dateForWeekday(d.weekday)]
      if (!s) continue
      if (d.tag !== 'OFF' && s.finished) trainings++
      if (s.cardioMinutes && s.cardioMinutes > 0) {
        cardioSessions++
        cardioMinutes += s.cardioMinutes
      }
    }
    return { trainings, cardioSessions, cardioMinutes }
  }, [data.sessions])

  const trainingDays = WORKOUT_PLAN.filter((d) => d.tag !== 'OFF').length
  const restDays = WORKOUT_PLAN.length - trainingDays

  const totalSets = day.exercises.length * SETS_PER_EXERCISE
  const doneSets = day.exercises.reduce(
    (acc, ex) => acc + (session?.sets[ex.id]?.filter((s) => s.done).length ?? 0),
    0,
  )
  const dayRanges = day.exercises.map((ex) => getRange(ex.id))
  const uniqueRanges = [...new Set(dayRanges.map((r) => `${r.min}-${r.max}`))]
  const rangeLabel = uniqueRanges.length === 1 ? uniqueRanges[0] : 'faixa própria de'
  const usingSuggestion = Object.entries(suggestedRanges()).every(([id, r]) => {
    const cur = getRange(id)
    return cur.min === r.min && cur.max === r.max
  })
  const usingOriginal = Object.keys(data.repRanges).length === 0
  const progress = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0

  return (
    <div className="treino-root -m-4 sm:-m-6 lg:-m-8 min-h-[calc(100vh-4rem)] bg-[#0a0b14] text-white">
      <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6 sm:py-10 space-y-8">
        {/* ---------- DIVISÃO ---------- */}
        <section className="rounded-3xl bg-gradient-to-b from-[#141a4a] via-[#0e1130] to-[#0a0b14] border border-white/10 p-5 sm:p-8">
          <span className="inline-block rounded-full bg-[#6b8cff] text-[#0a0b14] font-mono text-xs font-semibold tracking-[0.2em] px-4 py-1.5">
            A ESTRUTURA
          </span>
          <h1 className="font-impact uppercase text-5xl sm:text-7xl leading-[0.95] mt-4">
            Divisão
            <br />
            de treino
          </h1>

          <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {WORKOUT_PLAN.map((d) => {
              const off = d.tag === 'OFF'
              const selected = d.weekday === selectedWeekday
              const isToday = dateForWeekday(d.weekday) === todayKey
              const finished = data.sessions[dateForWeekday(d.weekday)]?.finished
              return (
                <li key={d.weekday}>
                  <button
                    type="button"
                    onClick={() => setSelectedWeekday(d.weekday)}
                    className={`w-full flex items-center gap-4 py-3.5 px-2 -mx-2 rounded-xl text-left transition-colors ${
                      selected ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <span
                      className={`font-mono text-sm w-10 shrink-0 ${
                        off ? 'text-white/40' : 'text-[#8aa4ff]'
                      }`}
                    >
                      {d.short}
                    </span>
                    <span
                      className={`flex-1 text-lg sm:text-2xl font-semibold ${
                        off ? 'text-white/40' : 'text-white'
                      }`}
                    >
                      {d.title}
                      {isToday && (
                        <span className="ml-2 align-middle font-mono text-[10px] tracking-widest text-[#0a0b14] bg-[#6b8cff] rounded px-1.5 py-0.5">
                          HOJE
                        </span>
                      )}
                    </span>
                    {finished && <Check className="h-4 w-4 text-emerald-400 shrink-0" />}
                    <span
                      className={`font-mono text-xs tracking-[0.15em] rounded-full border px-3 py-1 shrink-0 ${
                        off ? 'border-white/10 text-white/30' : 'border-white/40 text-white'
                      }`}
                    >
                      {d.tag}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="mt-5 flex flex-wrap gap-3">
            <Pill>
              <b className="text-[#8aa4ff]">{trainingDays}</b> treinos ·{' '}
              <b className="text-[#8aa4ff]">{restDays}</b> descansos
            </Pill>
            <Pill>
              esta semana: <b className="text-[#8aa4ff]">{weekStats.trainings}</b>/{trainingDays}{' '}
              treinos
            </Pill>
            <Pill>
              cardio: <b className="text-[#8aa4ff]">{weekStats.cardioSessions}</b> sessões ·{' '}
              <b className="text-[#8aa4ff]">{weekStats.cardioMinutes}</b> min
            </Pill>
          </div>
        </section>

        {/* ---------- DIA ---------- */}
        <DaySection
          day={day}
          dayDate={dayDate}
          isFuture={isFuture}
          progress={progress}
          doneSets={doneSets}
          totalSets={totalSets}
          finished={!!session?.finished}
          onToggleFinished={() => setFinished(dayDate, day.tag, !session?.finished)}
          onReset={() => resetSession(dayDate)}
          rangeLabel={rangeLabel}
        >
          {day.exercises.map((ex, i) => {
            const sets = session?.sets[ex.id] ?? emptySets()
            const last = getLastSets(ex.id, dayDate)
            const range = getRange(ex.id)
            const hint = progressionHint(last?.sets, range)
            return (
              <div key={ex.id} className="py-4">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-sm text-[#8aa4ff] w-6 shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1 text-lg sm:text-xl font-semibold">{ex.name}</span>
                  <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-white/50 text-right">
                    {ex.muscle}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingRange(editingRange === ex.id ? null : ex.id)}
                    aria-label={`Editar faixa de repetições de ${ex.name}`}
                    className={`shrink-0 font-mono text-[11px] rounded-full border px-2.5 py-1 transition-colors ${
                      editingRange === ex.id
                        ? 'border-[#6b8cff] bg-[#6b8cff] text-[#0a0b14]'
                        : 'border-white/20 text-[#8aa4ff] hover:border-white/50'
                    }`}
                  >
                    {range.min}-{range.max}
                  </button>
                </div>

                {editingRange === ex.id && (
                  <RangeEditor
                    range={range}
                    isolated={!!ex.isolated}
                    onSave={(r) => {
                      setRange(ex.id, r)
                      setEditingRange(null)
                    }}
                    onCancel={() => setEditingRange(null)}
                  />
                )}

                {hint && (
                  <p
                    className={`ml-10 mt-1 text-xs flex items-center gap-1.5 ${
                      hint.kind === 'subir'
                        ? 'text-emerald-400'
                        : hint.kind === 'reduzir'
                          ? 'text-amber-400'
                          : 'text-white/50'
                    }`}
                  >
                    {hint.kind === 'subir' ? (
                      <TrendingUp className="h-3.5 w-3.5" />
                    ) : hint.kind === 'reduzir' ? (
                      <TrendingDown className="h-3.5 w-3.5" />
                    ) : (
                      <Minus className="h-3.5 w-3.5" />
                    )}
                    {hint.text}
                    <span className="text-white/30">
                      · último: {format(new Date(`${last!.date}T12:00:00`), 'dd/MM')}
                    </span>
                  </p>
                )}

                <div className="ml-10 mt-3 grid gap-2">
                  {sets.map((s, idx) => {
                    const prev = last?.sets[idx]
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-white/40 w-10">S{idx + 1}</span>
                        <NumInput
                          label="kg"
                          value={s.weight}
                          placeholder={prev?.weight != null ? String(prev.weight) : '–'}
                          disabled={isFuture}
                          step={0.5}
                          onChange={(v) => updateSet(dayDate, day.tag, ex.id, idx, { weight: v })}
                        />
                        <NumInput
                          label="reps"
                          value={s.reps}
                          placeholder={
                            prev?.reps != null ? String(prev.reps) : `${range.min}-${range.max}`
                          }
                          disabled={isFuture}
                          step={1}
                          onChange={(v) => updateSet(dayDate, day.tag, ex.id, idx, { reps: v })}
                        />
                        <button
                          type="button"
                          disabled={isFuture}
                          aria-label={s.done ? 'Desmarcar série' : 'Concluir série'}
                          onClick={() => {
                            const done = !s.done
                            updateSet(dayDate, day.tag, ex.id, idx, {
                              done,
                              // se concluir sem preencher, assume os valores da última vez
                              weight: s.weight ?? (done ? (prev?.weight ?? null) : null),
                              reps: s.reps ?? (done ? (prev?.reps ?? null) : null),
                            })
                            if (done) startRest()
                          }}
                          className={`h-10 w-10 shrink-0 rounded-xl border flex items-center justify-center transition-colors disabled:opacity-30 ${
                            s.done
                              ? 'bg-[#6b8cff] border-[#6b8cff] text-[#0a0b14]'
                              : 'border-white/20 text-white/50 hover:border-white/50'
                          }`}
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        {s.done && s.reps != null && (s.reps < range.min || s.reps > range.max) && (
                          <span className="text-[11px] text-amber-400 font-mono">
                            {s.reps < range.min ? 'abaixo da faixa' : 'acima — suba carga'}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </DaySection>

        {/* ---------- CARDIO ---------- */}
        <section className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#10142e] to-[#0a0b14] p-5 sm:p-8">
          <span className="inline-block rounded-full bg-[#6b8cff] text-[#0a0b14] font-mono text-xs font-semibold tracking-[0.2em] px-4 py-1.5">
            COMPLEMENTO
          </span>
          <h2 className="font-impact uppercase text-5xl sm:text-6xl mt-4 flex items-center gap-3">
            Cardio <HeartPulse className="h-9 w-9 text-[#8aa4ff]" />
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto_1fr] items-stretch">
            {(Object.keys(CARDIO_OPTIONS) as CardioOption[]).map((key, i) => {
              const opt = CARDIO_OPTIONS[key]
              const active = data.cardioOption === key
              return (
                <FragmentWithOr key={key} showOr={i === 1}>
                  <button
                    type="button"
                    onClick={() => setCardioOption(key)}
                    className={`text-left rounded-2xl border p-5 transition-colors ${
                      active
                        ? 'border-[#6b8cff] bg-[#6b8cff]/10'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/30'
                    }`}
                  >
                    <div className="font-mono text-xs tracking-[0.2em] text-[#8aa4ff] uppercase">
                      {opt.label} {active && '· escolhida'}
                    </div>
                    <div className="mt-1 font-impact text-5xl">
                      {opt.minutes}
                      <span className="text-2xl ml-1">min</span>
                    </div>
                    <div className="mt-1 font-semibold">{opt.modalities}</div>
                    <div className="mt-1 font-mono text-[11px] tracking-[0.15em] uppercase text-white/50">
                      {opt.frequency}
                    </div>
                  </button>
                </FragmentWithOr>
              )
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-sm text-white/70">
              Cardio de{' '}
              <b className="text-white">
                {format(new Date(`${dayDate}T12:00:00`), 'EEEE, dd/MM', { locale: ptBR })}
              </b>
              :
            </span>
            <NumInput
              label="min"
              value={session?.cardioMinutes ?? null}
              placeholder="–"
              disabled={isFuture}
              step={5}
              onChange={(v) => setCardio(dayDate, day.tag, v)}
            />
            <span className="font-mono text-xs text-white/40">
              {data.cardioOption === 'curto'
                ? `meta: todos os dias · ${weekStats.cardioSessions}/7 nesta semana`
                : `meta: 2–3x · ${weekStats.cardioSessions}/3 nesta semana`}
            </span>
          </div>
        </section>

        {/* ---------- FAIXAS DE REPETIÇÃO ---------- */}
        <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-3">
            <Dumbbell className="h-5 w-5 text-[#8aa4ff]" />
            <span className="text-sm text-white/80">Faixas de repetição</span>
          </div>
          <p className="text-xs text-white/50">
            Toque no número ao lado de cada exercício (ex.: <span className="font-mono">6-8</span>)
            para mudar a faixa só dele. A sugestão de carga usa a faixa de cada exercício. Ou
            aplique uma predefinição:
          </p>
          <div className="flex flex-wrap gap-2">
            <PresetBtn active={usingOriginal} onClick={() => setAllRanges({})}>
              Plano original · tudo {DEFAULT_RANGE.min}-{DEFAULT_RANGE.max}
            </PresetBtn>
            <PresetBtn
              active={!usingOriginal && usingSuggestion}
              onClick={() => setAllRanges(suggestedRanges())}
            >
              Compostos {DEFAULT_RANGE.min}-{DEFAULT_RANGE.max} · isolados {ISOLATED_RANGE.min}-
              {ISOLATED_RANGE.max}
            </PresetBtn>
          </div>
        </section>

        {/* ---------- CONFIG DESCANSO ---------- */}
        <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-5 sm:p-6 flex flex-wrap items-center gap-3">
          <Timer className="h-5 w-5 text-[#8aa4ff]" />
          <span className="text-sm text-white/80">Descanso entre séries:</span>
          {REST_PRESETS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setRestSeconds(sec)}
              className={`font-mono text-xs rounded-full border px-3 py-1.5 ${
                data.restSeconds === sec
                  ? 'border-[#6b8cff] bg-[#6b8cff] text-[#0a0b14]'
                  : 'border-white/20 text-white/70 hover:border-white/50'
              }`}
            >
              {formatClock(sec)}
            </button>
          ))}
          <button
            type="button"
            onClick={startRest}
            className="ml-auto font-mono text-xs rounded-full border border-white/20 px-3 py-1.5 text-white/70 hover:border-white/50 flex items-center gap-1.5"
          >
            <Play className="h-3 w-3" /> iniciar agora
          </button>
        </section>
      </div>

      {/* ---------- TIMER FLUTUANTE ---------- */}
      {restLeft !== null && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-white/15 bg-[#141a4a]/95 backdrop-blur px-4 py-3 shadow-2xl flex items-center gap-3 text-white">
          <Timer className="h-5 w-5 text-[#8aa4ff]" />
          <div className="flex-1">
            <div className="font-mono text-[10px] tracking-[0.2em] text-white/50">
              {restLeft <= 0 ? 'BORA, PRÓXIMA SÉRIE' : 'DESCANSO'}
            </div>
            <div className="font-impact text-3xl leading-none">
              {formatClock(Math.max(0, restLeft))}
            </div>
          </div>
          <IconBtn label="-15s" onClick={() => setRestLeft((v) => Math.max(0, (v ?? 0) - 15))}>
            <Minus className="h-4 w-4" />
          </IconBtn>
          <IconBtn label="+15s" onClick={() => setRestLeft((v) => (v ?? 0) + 15)}>
            <Plus className="h-4 w-4" />
          </IconBtn>
          <IconBtn
            label={restPaused ? 'Continuar' : 'Pausar'}
            onClick={() => setRestPaused((p) => !p)}
          >
            {restPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </IconBtn>
          <IconBtn label="Fechar" onClick={() => setRestLeft(null)}>
            <X className="h-4 w-4" />
          </IconBtn>
        </div>
      )}
    </div>
  )
}

/* ---------------- sub-componentes ---------------- */

function DaySection({
  day,
  dayDate,
  isFuture,
  progress,
  doneSets,
  totalSets,
  finished,
  onToggleFinished,
  onReset,
  rangeLabel,
  children,
}: {
  day: WorkoutDay
  dayDate: string
  isFuture: boolean
  progress: number
  doneSets: number
  totalSets: number
  finished: boolean
  onToggleFinished: () => void
  onReset: () => void
  rangeLabel: string
  children: React.ReactNode
}) {
  const off = day.tag === 'OFF'
  const dateLabel = format(new Date(`${dayDate}T12:00:00`), 'dd/MM')

  return (
    <section className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#11152f] to-[#0a0b14] p-5 sm:p-8">
      <div className="flex items-center gap-3 flex-wrap">
        <span className="inline-block rounded-full bg-[#6b8cff] text-[#0a0b14] font-mono text-xs font-semibold tracking-[0.2em] px-4 py-1.5 uppercase">
          {day.long} · {dateLabel}
        </span>
        {isFuture && (
          <span className="font-mono text-[11px] tracking-widest text-white/40">
            PRÉVIA — AINDA NÃO CHEGOU
          </span>
        )}
      </div>
      <h2 className="font-impact uppercase text-6xl sm:text-8xl leading-none mt-4">
        {day.tag === 'OFF' ? 'OFF' : day.tag}
      </h2>
      <p className="text-white/70 text-lg mt-1">{day.subtitle}</p>

      {off ? (
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 flex items-start gap-4">
          <Dumbbell className="h-6 w-6 text-white/30 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-lg">Dia de descanso</p>
            <p className="text-white/60 text-sm mt-1">
              Sem musculação hoje. Se escolheu a opção 02 de cardio, este é um bom dia para corrida
              ou esporte — registre abaixo.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-5">
            <div className="flex justify-between font-mono text-[11px] text-white/50 mb-1.5">
              <span>
                {doneSets}/{totalSets} séries
              </span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#6b8cff] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="mt-4 divide-y divide-white/10 border-y border-white/10">{children}</div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Pill>
              <b className="text-[#8aa4ff]">{SETS_PER_EXERCISE}</b> séries ×{' '}
              <b className="text-[#8aa4ff]">{rangeLabel}</b> repetições
            </Pill>
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={onReset}
                disabled={isFuture}
                className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/70 hover:border-white/50 flex items-center gap-2 disabled:opacity-30"
              >
                <RotateCcw className="h-4 w-4" /> Limpar
              </button>
              <button
                type="button"
                onClick={onToggleFinished}
                disabled={isFuture}
                className={`rounded-full px-5 py-2 text-sm font-semibold flex items-center gap-2 disabled:opacity-30 ${
                  finished
                    ? 'bg-emerald-500 text-[#0a0b14]'
                    : 'bg-[#6b8cff] text-[#0a0b14] hover:bg-[#8aa4ff]'
                }`}
              >
                <Check className="h-4 w-4" /> {finished ? 'Treino concluído' : 'Concluir treino'}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

function RangeEditor({
  range,
  isolated,
  onSave,
  onCancel,
}: {
  range: RepRange
  isolated: boolean
  onSave: (r: RepRange | null) => void
  onCancel: () => void
}) {
  const [min, setMin] = useState(String(range.min))
  const [max, setMax] = useState(String(range.max))
  const quick: RepRange[] = [
    { min: 4, max: 6 },
    { min: 6, max: 8 },
    { min: 8, max: 12 },
    { min: 10, max: 15 },
    { min: 12, max: 20 },
  ]
  const save = () => {
    const lo = Number(min)
    const hi = Number(max)
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo <= 0 || hi <= 0) return
    onSave(sanitizeRange(lo, hi))
  }
  const inputCls =
    'h-10 w-16 rounded-xl border border-white/15 bg-white/[0.04] px-3 font-mono text-sm text-white focus:outline-none focus:border-[#6b8cff]'
  return (
    <div className="ml-10 mt-3 rounded-2xl border border-[#6b8cff]/40 bg-[#6b8cff]/5 p-3 space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {quick.map((q) => (
          <button
            key={`${q.min}-${q.max}`}
            type="button"
            onClick={() => onSave(q)}
            className={`font-mono text-xs rounded-full border px-2.5 py-1 ${
              q.min === range.min && q.max === range.max
                ? 'border-[#6b8cff] bg-[#6b8cff] text-[#0a0b14]'
                : 'border-white/20 text-white/70 hover:border-white/50'
            }`}
          >
            {q.min}-{q.max}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          aria-label="Mínimo de repetições"
          inputMode="numeric"
          value={min}
          onChange={(e) => setMin(e.target.value)}
          className={inputCls}
        />
        <span className="text-white/40">a</span>
        <input
          aria-label="Máximo de repetições"
          inputMode="numeric"
          value={max}
          onChange={(e) => setMax(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && save()}
          className={inputCls}
        />
        <button
          type="button"
          onClick={save}
          className="rounded-full bg-[#6b8cff] text-[#0a0b14] px-4 py-2 text-sm font-semibold"
        >
          Salvar
        </button>
        <button
          type="button"
          onClick={() => onSave(null)}
          className="text-xs text-white/50 underline"
        >
          voltar ao plano ({DEFAULT_RANGE.min}-{DEFAULT_RANGE.max})
        </button>
        <button type="button" onClick={onCancel} className="text-xs text-white/50 underline">
          cancelar
        </button>
      </div>
      {isolated && (
        <p className="text-[11px] text-white/40">
          Exercício isolado: faixas mais altas (10-15) costumam funcionar melhor que 6-8.
        </p>
      )}
    </div>
  )
}

function PresetBtn({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`font-mono text-xs rounded-full border px-3 py-1.5 ${
        active
          ? 'border-[#6b8cff] bg-[#6b8cff] text-[#0a0b14]'
          : 'border-white/20 text-white/70 hover:border-white/50'
      }`}
    >
      {children}
    </button>
  )
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-sm text-white/90">
      {children}
    </span>
  )
}

function NumInput({
  label,
  value,
  placeholder,
  disabled,
  step,
  onChange,
}: {
  label: string
  value: number | null
  placeholder: string
  disabled?: boolean
  step: number
  onChange: (v: number | null) => void
}) {
  // estado local para permitir digitar "52," sem perder o texto
  const [text, setText] = useState(value == null ? '' : String(value))
  useEffect(() => {
    setText(value == null ? '' : String(value))
  }, [value])

  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <input
        type="text"
        inputMode={step % 1 === 0 ? 'numeric' : 'decimal'}
        value={text}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => onChange(parseNum(text))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
        }}
        className="h-10 w-[5.5rem] rounded-xl border border-white/15 bg-white/[0.04] pl-3 pr-9 font-mono text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-[#6b8cff] disabled:opacity-30"
      />
      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-white/40">
        {label}
      </span>
    </label>
  )
}

function IconBtn({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="h-9 w-9 rounded-xl border border-white/15 flex items-center justify-center hover:border-white/40"
    >
      {children}
    </button>
  )
}

function FragmentWithOr({ showOr, children }: { showOr: boolean; children: React.ReactNode }) {
  return (
    <>
      {showOr && (
        <div className="flex sm:flex-col items-center justify-center gap-3 font-mono text-xs tracking-[0.3em] text-white/40">
          <span className="h-px sm:h-full sm:w-px flex-1 bg-white/10" />
          OU
          <span className="h-px sm:h-full sm:w-px flex-1 bg-white/10" />
        </div>
      )}
      {children}
    </>
  )
}
