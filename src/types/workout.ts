/* Workout plan definition (PPL + Upper/Lower) and log types */

export type WorkoutTag = 'PUSH' | 'PULL' | 'LEGS' | 'UPPER' | 'LOWER' | 'OFF'

export interface Exercise {
  id: string
  name: string
  muscle: string
  /** exercício isolado (monoarticular) — usado na sugestão de faixa 10-15 */
  isolated?: boolean
}

export interface RepRange {
  min: number
  max: number
}

export interface WorkoutDay {
  /** 0 = domingo ... 6 = sábado (Date.getDay()) */
  weekday: number
  short: string
  long: string
  tag: WorkoutTag
  title: string
  subtitle: string
  exercises: Exercise[]
}

export const SETS_PER_EXERCISE = 3
/** Faixa do plano original: 6-8 em tudo */
export const DEFAULT_RANGE: RepRange = { min: 6, max: 8 }
/** Sugestão para isolados */
export const ISOLATED_RANGE: RepRange = { min: 10, max: 15 }

export const WORKOUT_PLAN: WorkoutDay[] = [
  {
    weekday: 1,
    short: 'SEG',
    long: 'Segunda-feira',
    tag: 'PUSH',
    title: 'Peito, ombro e tríceps',
    subtitle: 'Peito · Ombro · Tríceps',
    exercises: [
      { id: 'crucifixo-maquina', name: 'Crucifixo na máquina', muscle: 'Peito', isolated: true },
      { id: 'supino-inclinado', name: 'Supino inclinado', muscle: 'Peito sup.' },
      { id: 'elevacao-frontal', name: 'Elevação frontal', muscle: 'Ombro', isolated: true },
      { id: 'elevacao-lateral', name: 'Elevação lateral', muscle: 'Ombro', isolated: true },
      { id: 'triceps-corda', name: 'Tríceps corda', muscle: 'Tríceps', isolated: true },
      { id: 'triceps-frances', name: 'Tríceps francês', muscle: 'Tríceps', isolated: true },
    ],
  },
  {
    weekday: 2,
    short: 'TER',
    long: 'Terça-feira',
    tag: 'PULL',
    title: 'Costas e bíceps',
    subtitle: 'Costas · Bíceps',
    exercises: [
      { id: 'remada-unilateral', name: 'Remada unilateral', muscle: 'Costas' },
      { id: 'puxada-supinada', name: 'Puxada supinada', muscle: 'Dorsal' },
      { id: 'remada-baixa-barra', name: 'Remada baixa com barra', muscle: 'Costas' },
      { id: 'encolhimento', name: 'Encolhimento', muscle: 'Trapézio', isolated: true },
      { id: 'rosca-martelo', name: 'Rosca martelo', muscle: 'Bíceps', isolated: true },
      { id: 'rosca-scott', name: 'Rosca scott', muscle: 'Bíceps', isolated: true },
    ],
  },
  {
    weekday: 3,
    short: 'QUA',
    long: 'Quarta-feira',
    tag: 'LEGS',
    title: 'Inferior completo',
    subtitle: 'Inferior completo',
    exercises: [
      { id: 'rdl', name: 'RDL', muscle: 'Posterior' },
      { id: 'leg-press', name: 'Leg press', muscle: 'Quadríceps' },
      { id: 'cadeira-flexora', name: 'Cadeira flexora', muscle: 'Posterior', isolated: true },
      { id: 'cadeira-extensora', name: 'Cadeira extensora', muscle: 'Quadríceps', isolated: true },
      { id: 'elevacao-pelvica', name: 'Elevação pélvica', muscle: 'Glúteo' },
      {
        id: 'panturrilha-sentado',
        name: 'Panturrilha sentado',
        muscle: 'Panturrilha',
        isolated: true,
      },
    ],
  },
  {
    weekday: 4,
    short: 'QUI',
    long: 'Quinta-feira',
    tag: 'OFF',
    title: 'Descanso',
    subtitle: 'Recuperação',
    exercises: [],
  },
  {
    weekday: 5,
    short: 'SEX',
    long: 'Sexta-feira',
    tag: 'UPPER',
    title: 'Superior completo',
    subtitle: 'Superior completo',
    exercises: [
      { id: 'supino-reto', name: 'Supino reto', muscle: 'Peito' },
      { id: 'desenvolvimento', name: 'Desenvolvimento', muscle: 'Ombro' },
      { id: 'puxada-aberta', name: 'Puxada aberta', muscle: 'Dorsal' },
      {
        id: 'rosca-banco-inclinado',
        name: 'Rosca no banco inclinado',
        muscle: 'Bíceps',
        isolated: true,
      },
      { id: 'triceps-testa', name: 'Tríceps testa', muscle: 'Tríceps', isolated: true },
      {
        id: 'elevacao-lateral-polia',
        name: 'Elevação lateral na polia',
        muscle: 'Ombro',
        isolated: true,
      },
    ],
  },
  {
    weekday: 6,
    short: 'SÁB',
    long: 'Sábado',
    tag: 'LOWER',
    title: 'Inferior completo',
    subtitle: 'Inferior completo',
    exercises: [
      { id: 'cadeira-abdutora', name: 'Cadeira abdutora', muscle: 'Glúteo', isolated: true },
      { id: 'cadeira-adutora', name: 'Cadeira adutora', muscle: 'Adutores', isolated: true },
      { id: 'afundo-smith', name: 'Afundo no smith', muscle: 'Quad. · Glúteo' },
      { id: 'stiff', name: 'Stiff', muscle: 'Posterior' },
      {
        id: 'agachamento-frontal-calcanhar',
        name: 'Agachamento frontal com calcanhar elevado',
        muscle: 'Quadríceps',
      },
      {
        id: 'panturrilha-perna-esticada',
        name: 'Panturrilha com perna esticada',
        muscle: 'Panturrilha',
        isolated: true,
      },
    ],
  },
  {
    weekday: 0,
    short: 'DOM',
    long: 'Domingo',
    tag: 'OFF',
    title: 'Descanso',
    subtitle: 'Recuperação',
    exercises: [],
  },
]

export type CardioOption = 'curto' | 'longo'

export const CARDIO_OPTIONS: Record<
  CardioOption,
  { label: string; minutes: string; modalities: string; frequency: string }
> = {
  curto: {
    label: 'Opção 01',
    minutes: '15-20',
    modalities: 'Esteira inclinada, escada ou bike',
    frequency: 'Todos os dias · após o treino',
  },
  longo: {
    label: 'Opção 02',
    minutes: '30-40',
    modalities: 'Corrida ou esportes',
    frequency: '2 a 3x na semana',
  },
}

export interface SetLog {
  weight: number | null
  reps: number | null
  done: boolean
}

export interface SessionLog {
  /** yyyy-MM-dd */
  date: string
  tag: WorkoutTag
  /** exerciseId -> sets */
  sets: Record<string, SetLog[]>
  cardioMinutes: number | null
  finished: boolean
}

export interface WorkoutData {
  sessions: Record<string, SessionLog>
  cardioOption: CardioOption
  restSeconds: number
  /** exerciseId -> faixa personalizada (ausente = DEFAULT_RANGE) */
  repRanges: Record<string, RepRange>
}

export function getPlanForWeekday(weekday: number): WorkoutDay {
  return WORKOUT_PLAN.find((d) => d.weekday === weekday) ?? WORKOUT_PLAN[0]
}

export function emptySets(): SetLog[] {
  return Array.from({ length: SETS_PER_EXERCISE }, () => ({
    weight: null,
    reps: null,
    done: false,
  }))
}

/**
 * Dupla progressão: se todas as séries da última sessão bateram o topo da faixa (8 reps)
 * com a mesma carga, sugere aumentar a carga. Se alguma ficou abaixo de 6, sugere manter/reduzir.
 */
export function progressionHint(
  sets: SetLog[] | undefined,
  range: RepRange,
): {
  kind: 'subir' | 'manter' | 'reduzir'
  text: string
} | null {
  if (!sets) return null
  const done = sets.filter((s) => s.done && s.reps != null && s.weight != null)
  if (done.length === 0) return null
  const allTop = done.length === SETS_PER_EXERCISE && done.every((s) => (s.reps ?? 0) >= range.max)
  const anyBelow = done.some((s) => (s.reps ?? 0) < range.min)
  const maxW = Math.max(...done.map((s) => s.weight ?? 0))
  if (allTop)
    return {
      kind: 'subir',
      text: `Bateu ${range.max} reps em tudo — suba a carga (acima de ${maxW} kg)`,
    }
  if (anyBelow)
    return {
      kind: 'reduzir',
      text: `Ficou abaixo de ${range.min} reps — mantenha ou reduza ${maxW} kg`,
    }
  return { kind: 'manter', text: `Mantenha ${maxW} kg e busque mais reps` }
}

export const ALL_EXERCISES: Exercise[] = WORKOUT_PLAN.flatMap((d) => d.exercises)

/** Compostos 6-8, isolados 10-15 */
export function suggestedRanges(): Record<string, RepRange> {
  return Object.fromEntries(
    ALL_EXERCISES.map((e) => [e.id, e.isolated ? ISOLATED_RANGE : DEFAULT_RANGE]),
  )
}

export function sanitizeRange(min: number, max: number): RepRange {
  const lo = Math.max(1, Math.min(50, Math.round(min)))
  const hi = Math.max(1, Math.min(50, Math.round(max)))
  return lo <= hi ? { min: lo, max: hi } : { min: hi, max: lo }
}
