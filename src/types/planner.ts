import { format, parseISO, subDays, isSameDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export type Priority = 'alta' | 'media' | 'baixa'

export interface Task {
  id: string
  title: string
  completed: boolean
  priority: Priority
  date: string // YYYY-MM-DD
  createdAt: number
}

export interface CalendarEvent {
  id: string
  title: string
  time: string // '08:00', '09:00', etc.
  date: string // YYYY-MM-DD
  createdAt: number
}

export interface Habit {
  id: string
  name: string
  // Array of dates YYYY-MM-DD where this habit was completed
  completedDates: string[]
  createdAt: number
}

export interface AppData {
  userName: string
  tasks: Task[]
  events: CalendarEvent[]
  habits: Habit[]
  quickNotes: string
  theme: 'light' | 'dark'
}

export const STORAGE_KEY = 'meu-dia-app-dados'

export const SCHEDULE_HOURS = [
  '06:00',
  '07:00',
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
]

export const MOTIVATIONAL_QUOTES = [
  'Cada passo hoje constrói o seu amanhã com clareza e propósito.',
  'O foco no essencial transforma pequenas ações em grandes conquistas.',
  'Respire fundo, defina sua prioridade e aproveite o ritmo do seu dia.',
  'Produtividade é cuidar da sua energia, não apenas do seu tempo.',
  'Comece pelo mais importante. O restante flui com leveza.',
  'Um dia bem organizado é o primeiro degrau para a tranquilidade.',
  'Grandes jornadas são feitas de minutos intencionais.',
]

export function getTodayKey(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function formatFullDatePtBR(date: Date = new Date()): string {
  // e.g. "terça-feira, 18 de junho"
  const formatted = format(date, "EEEE, d 'de' MMMM", { locale: ptBR })
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

export function getGreeting(hour: number = new Date().getHours()): {
  text: string
  period: 'manha' | 'tarde' | 'noite'
} {
  if (hour < 12) {
    return { text: 'Bom dia', period: 'manha' }
  }
  if (hour < 18) {
    return { text: 'Boa tarde', period: 'tarde' }
  }
  return { text: 'Boa noite', period: 'noite' }
}

export function calculateHabitStreak(completedDates: string[]): number {
  if (!completedDates || completedDates.length === 0) return 0

  const datesSet = new Set(completedDates)
  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')
  const yesterdayStr = format(subDays(today, 1), 'yyyy-MM-dd')

  // Streak continues if completed today OR yesterday
  let checkDate = datesSet.has(todayStr)
    ? today
    : datesSet.has(yesterdayStr)
      ? subDays(today, 1)
      : null

  if (!checkDate) return 0

  let streak = 0
  while (true) {
    const key = format(checkDate, 'yyyy-MM-dd')
    if (datesSet.has(key)) {
      streak++
      checkDate = subDays(checkDate, 1)
    } else {
      break
    }
  }

  return streak
}

export function isHabitCompletedToday(habit: Habit, dateStr: string = getTodayKey()): boolean {
  return habit.completedDates.includes(dateStr)
}

export function getInitialSeedData(): AppData {
  const today = getTodayKey()
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd')
  const twoDaysAgo = format(subDays(new Date(), 2), 'yyyy-MM-dd')

  return {
    userName: 'Você',
    theme: 'light',
    quickNotes: `• Revisar metas da semana\n• Beber pelo menos 2L de água\n• Planejar a apresentação de amanhã`,
    tasks: [
      {
        id: 't-1',
        title: 'Revisar principais prioridades do projeto',
        completed: false,
        priority: 'alta',
        date: today,
        createdAt: Date.now() - 3600000 * 3,
      },
      {
        id: 't-2',
        title: 'Reunião de alinhamento com a equipe',
        completed: true,
        priority: 'media',
        date: today,
        createdAt: Date.now() - 3600000 * 2,
      },
      {
        id: 't-3',
        title: 'Organizar documentos e responder e-mails',
        completed: false,
        priority: 'baixa',
        date: today,
        createdAt: Date.now() - 3600000,
      },
    ],
    events: [
      {
        id: 'e-1',
        title: 'Planejamento matinal e café com a equipe',
        time: '08:00',
        date: today,
        createdAt: Date.now() - 5000000,
      },
      {
        id: 'e-2',
        title: 'Reunião de alinhamento de projeto',
        time: '10:00',
        date: today,
        createdAt: Date.now() - 4000000,
      },
      {
        id: 'e-3',
        title: 'Revisão de entregas e foco individual',
        time: '14:00',
        date: today,
        createdAt: Date.now() - 3000000,
      },
    ],
    habits: [
      {
        id: 'h-1',
        name: 'Beber 2L de água',
        completedDates: [twoDaysAgo, yesterday, today],
        createdAt: Date.now() - 86400000 * 5,
      },
      {
        id: 'h-2',
        name: '30 minutos de leitura ou estudo',
        completedDates: [yesterday],
        createdAt: Date.now() - 86400000 * 4,
      },
      {
        id: 'h-3',
        name: 'Caminhada ou exercício leve',
        completedDates: [twoDaysAgo, yesterday],
        createdAt: Date.now() - 86400000 * 3,
      },
    ],
  }
}
