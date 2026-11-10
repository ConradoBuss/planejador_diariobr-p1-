import { format, startOfWeek, addDays } from 'date-fns'

export type DayKey = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom'

export interface Exercise {
  id: string
  name: string
  muscle: string
}

export interface WorkoutDay {
  key: DayKey
  short: string
  weekday: string
  tag: string // PUSH, PULL, LEGS, OFF...
  title: string
  subtitle: string
  exercises: Exercise[]
}

export const SETS_PER_EXERCISE = 3
export const REP_RANGE = { min: 6, max: 8 }

export const WORKOUT_SPLIT: WorkoutDay[] = [
  {
    key: 'seg',
    short: 'SEG',
    weekday: 'Segunda-feira',
    tag: 'PUSH',
    title: 'Push',
    subtitle: 'Peito · Ombro · Tríceps',
    exercises: [
      { id: 'crucifixo-maquina', name: 'Crucifixo na máquina', muscle: 'Peito' },
      { id: 'supino-inclinado', name: 'Supino inclinado', muscle: 'Peito sup.' },
      { id: 'elevacao-frontal', name: 'Elevação frontal', muscle: 'Ombro' },
      { id: 'elevacao-lateral', name: 'Elevação lateral', muscle: 'Ombro' },
      { id: 'triceps-corda', name: 'Tríceps corda', muscle: 'Tríceps' },
      { id: 'triceps-frances', name: 'Tríceps francês', muscle: 'Tríceps' },
    ],
  },
  {
    key: 'ter',
    short: 'TER',
    weekday: 'Terça-feira',
    tag: 'PULL',
    title: 'Pull',
    subtitle: 'Costas · Bíceps',
    exercises: [
      { id: 'remada-unilateral', name: 'Remada unilateral', muscle: 'Costas' },
      { id: 'puxada-supinada', name: 'Puxada supinada', muscle: 'Dorsal' },
      { id: 'remada-baixa-barra', name: 'Remada baixa com barra', muscle: 'Costas' },
      { id: 'encolhimento', name: 'Encolhimento', muscle: 'Trapézio' },
      { id: 'rosca-martelo', name: 'Rosca martelo', muscle: 'Bíceps' },
      { id: 'rosca-scott', name: 'Rosca scott', muscle: 'Bíceps' },
    ],
  },
  {
    key: 'qua',
    short: 'QUA',
    weekday: 'Quarta-feira',
    tag: 'LEGS',
    title: 'Legs',
    subtitle: 'Inferior completo',
    exercises: [
      { id: 'rdl', name: 'RDL', muscle: 'Posterior' },
      { id: 'leg-press', name: 'Leg press', muscle: 'Quadríceps' },
      { id: 'cadeira-flexora', name: 'Cadeira flexora', muscle: 'Posterior' },
      { id: 'cadeira-extensora', name: 'Cadeira extensora', muscle: 'Quadríceps' },
      { id: 'elevacao-pelvica', name: 'Elevação pélvica', muscle: 'Glúteo' },
      { id: 'panturrilha-sentado', name: 'Panturrilha sentado', muscle: 'Panturrilha' },
    ],
  },
  {
    key: 'qui',
    short: 'QUI',
    weekday: 'Quinta-feira',
    tag: 'OFF',
    title: 'Descanso',
    subtitle: 'Recuperação',
    exercises: [],
  },
  {
    key: 'sex',
    short: 'SEX',
    weekday: 'Sexta-feira',
    tag: 'UPPER',
    title: 'Upper',
    subtitle: 'Superior completo',
    exercises: [
      { id: 'supino-reto', name: 'Supino reto', muscle: 'Peito' },
      { id: 'desenvolvimento', name: 'Desenvolvimento', muscle: 'Ombro' },
      { id: 'puxada-aberta', name: 'Puxada aberta', muscle: 'Dorsal' },
      { id: 'rosca-banco-inclinado', name: 'Rosca no banco inclinado', muscle: 'Bíceps' },
      { id: 'triceps-testa', name: 'Tríceps testa', muscle: 'Tríceps' },
      { id: 'elevacao-lateral-polia', name: 'Elevação lateral na polia', muscle: 'Ombro' },
    ],
  },
  {
    key: 'sab',
    short: 'SÁB',
    weekday: 'Sábado',
    tag: 'LOWER',
    title: 'Lower',
    subtitle: 'Inferior completo',
    exercises: [
      { id: 'cadeira-abdutora', name: 'Cadeira abdutora', muscle: 'Glúteo' },
      { id: 'cadeira-adutora', name: 'Cadeira adutora', muscle: 'Adutores' },
      { id: 'afundo-smith', name: 'Afundo no smith', muscle: 'Quad. · Glúteo' },
      { id: 'stiff', name: 'Stiff', muscle: 'Posterior' },
      {
        id: 'agachamento-frontal-calcanhar',
        name: 'Agachamento frontal com calcanhar elevado',
        muscle: 'Quadríceps',
      },
      { id: 'panturrilha-perna-esticada', name: 'Panturrilha com perna esticada', muscle: 'Panturrilha' },
    ],
  },
  {
    key: 'dom',
    short: 'DOM',
    weekday: 'Domingo',
    tag: 'OFF',
    title: 'Descanso',
    subtitle: 'Recuperação',
    exercises: [],
  },
]

export type CardioOption = 'opcao1' | 'opcao2'

export const CARDIO_OPTIONS: Record<
  CardioOption,
  { label: string; duration: string; activity: string; frequency: string }
> = {
  opcao1: {
    label: 'Opção 01',
    duration: '15-20 min',
    activity: 'Esteira inclinada, escada ou bike',
    frequency: 'Todos os dias · após o treino',
  },
  opcao2: {
    label: 'Opção 02',
    duration: '30-40 min',
    activity: 'Corrida ou esportes',
    frequency: '2 a 3x na semana',
  },
}

export interface SetLog {
  weight: string
  reps: string
  done: boolean
}

export interface DayLog {
  sets: Record<string, SetLog[]> // exerciseId -> sets
  cardio: CardioOption | null
}

export type WorkoutLogs = Record<string, DayLog> // YYYY-MM-DD -> log

export const WORKOUT_STORAGE_KEY = 'meu-dia-treino-logs'

export function emptySets(): SetLog[] {
  return Array.from({ length: SETS_PER_EXERCISE }, () => ({ weight: '', reps: '', done: false }))
}

/** Índice 0 = segunda ... 6 = domingo */
export function weekdayIndex(date: Date = new Date()): number {
  return (date.getDay() + 6) % 7
}

/** Datas (YYYY-MM-DD) da semana atual, começando na segunda. */
export function currentWeekDates(ref: Date = new Date()): string[] {
  const monday = startOfWeek(ref, { weekStartsOn: 1 })
  return Array.from({ length: 7 }, (_, i) => format(addDays(monday, i), 'yyyy-MM-dd'))
}

/** Último registro concluído de um exercício antes da data informada. */
export function lastPerformance(
  logs: WorkoutLogs,
  exerciseId: string,
  beforeDate: string,
): { date: string; sets: SetLog[] } | null {
  const dates = Object.keys(logs)
    .filter((d) => d < beforeDate)
    .sort()
    .reverse()
  for (const d of dates) {
    const sets = logs[d]?.sets?.[exerciseId]?.filter((s) => s.done && (s.weight || s.reps))
    if (sets && sets.length > 0) return { date: d, sets }
  }
  return null
}
