import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import {
  AppData,
  CalendarEvent,
  Habit,
  Priority,
  STORAGE_KEY,
  Task,
  getInitialSeedData,
  getTodayKey,
} from '@/types/planner'
import { toast } from 'sonner'

interface PlannerContextType {
  data: AppData
  selectedDate: string
  setSelectedDate: (date: string) => void
  // Tasks
  addTask: (title: string, priority?: Priority, date?: string) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void
  // Events
  addEvent: (title: string, time: string, date?: string) => void
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void
  moveEvent: (id: string, newTime: string, newDate?: string) => void
  deleteEvent: (id: string) => void
  // Habits
  addHabit: (name: string) => void
  toggleHabit: (id: string, dateStr?: string) => void
  deleteHabit: (id: string) => void
  // Notes
  updateNotes: (notes: string) => void
  // User & Theme
  setUserName: (name: string) => void
  setTheme: (theme: 'light' | 'dark') => void
  toggleTheme: () => void
  // Data management
  resetData: () => void
  importData: (imported: AppData) => boolean
  exportData: () => void
  // Fast action modal trigger
  quickActionOpen: boolean
  setQuickActionOpen: (open: boolean) => void
  quickActionDefaultTab: 'task' | 'event' | 'note'
  openQuickAction: (tab?: 'task' | 'event' | 'note') => void
  // Focus triggers
  taskInputRefTrigger: () => void
  registerFocusTaskInput: (fn: () => void) => void
  registerFocusNotes: (fn: () => void) => void
  focusNotesTrigger: () => void
}

const PlannerContext = createContext<PlannerContextType | null>(null)

export const PlannerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppData>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as AppData
        if (parsed && Array.isArray(parsed.tasks) && Array.isArray(parsed.events)) {
          return parsed
        }
      }
    } catch (e) {
      console.error('Erro ao ler localStorage', e)
    }
    return getInitialSeedData()
  })

  const [selectedDate, setSelectedDate] = useState<string>(getTodayKey())
  const [quickActionOpen, setQuickActionOpen] = useState(false)
  const [quickActionDefaultTab, setQuickActionDefaultTab] = useState<'task' | 'event' | 'note'>(
    'task',
  )

  const focusTaskInputRef = useRef<(() => void) | null>(null)
  const focusNotesRef = useRef<(() => void) | null>(null)

  const registerFocusTaskInput = useCallback((fn: () => void) => {
    focusTaskInputRef.current = fn
  }, [])

  const taskInputRefTrigger = useCallback(() => {
    if (focusTaskInputRef.current) {
      focusTaskInputRef.current()
    }
  }, [])

  const registerFocusNotes = useCallback((fn: () => void) => {
    focusNotesRef.current = fn
  }, [])

  const focusNotesTrigger = useCallback(() => {
    if (focusNotesRef.current) {
      focusNotesRef.current()
    }
  }, [])

  // Sync with localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch (e) {
      console.error('Erro ao salvar no localStorage', e)
    }
  }, [data])

  // Apply dark theme class to documentElement
  useEffect(() => {
    const root = document.documentElement
    if (data.theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [data.theme])

  // Tasks actions
  const addTask = useCallback((title: string, priority: Priority = 'media', dateStr?: string) => {
    if (!title.trim()) return
    const targetDate = dateStr || getTodayKey()
    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim(),
      completed: false,
      priority,
      date: targetDate,
      createdAt: Date.now(),
    }
    setData((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }))
    toast.success('Tarefa adicionada com sucesso!')
  }, [])

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }))
  }, [])

  const toggleTask = useCallback((id: string) => {
    setData((prev) => {
      let isDone = false
      const updated = prev.tasks.map((t) => {
        if (t.id === id) {
          isDone = !t.completed
          return { ...t, completed: !t.completed }
        }
        return t
      })
      if (isDone) {
        toast.success('Tarefa concluída! Parabéns!')
      }
      return { ...prev, tasks: updated }
    })
  }, [])

  const deleteTask = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }))
    toast.info('Tarefa removida')
  }, [])

  // Events actions
  const addEvent = useCallback((title: string, time: string, dateStr?: string) => {
    if (!title.trim()) return
    const targetDate = dateStr || getTodayKey()
    const newEvent: CalendarEvent = {
      id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim(),
      time,
      date: targetDate,
      createdAt: Date.now(),
    }
    setData((prev) => ({
      ...prev,
      events: [...prev.events.filter((e) => !(e.date === targetDate && e.time === time)), newEvent],
    }))
    toast.success(`Evento agendado para ${time}`)
  }, [])

  const updateEvent = useCallback((id: string, updates: Partial<CalendarEvent>) => {
    setData((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    }))
    toast.success('Evento atualizado')
  }, [])

  const moveEvent = useCallback((id: string, newTime: string, newDate?: string) => {
    setData((prev) => {
      const existing = prev.events.find((e) => e.id === id)
      if (!existing) return prev
      const targetDate = newDate || existing.date

      // If slot occupied in same date and time by another event, swap or replace
      const otherEvents = prev.events.filter(
        (e) => e.id !== id && !(e.date === targetDate && e.time === newTime),
      )
      const moved: CalendarEvent = {
        ...existing,
        time: newTime,
        date: targetDate,
      }
      return {
        ...prev,
        events: [...otherEvents, moved],
      }
    })
    toast.info(`Evento movido para ${newTime}`)
  }, [])

  const deleteEvent = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== id),
    }))
    toast.info('Evento removido da agenda')
  }, [])

  // Habits actions
  const addHabit = useCallback((name: string) => {
    if (!name.trim()) return
    const newHabit: Habit = {
      id: `habit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      completedDates: [],
      createdAt: Date.now(),
    }
    setData((prev) => ({
      ...prev,
      habits: [...prev.habits, newHabit],
    }))
    toast.success('Novo hábito registrado!')
  }, [])

  const toggleHabit = useCallback((id: string, targetDateStr?: string) => {
    const dateStr = targetDateStr || getTodayKey()
    setData((prev) => {
      let markAsDone = false
      const nextHabits = prev.habits.map((h) => {
        if (h.id === id) {
          const hasDate = h.completedDates.includes(dateStr)
          markAsDone = !hasDate
          const updatedDates = hasDate
            ? h.completedDates.filter((d) => d !== dateStr)
            : [...h.completedDates, dateStr]
          return { ...h, completedDates: updatedDates }
        }
        return h
      })
      if (markAsDone) {
        toast.success('Hábito concluído hoje! Continue com o streak! 🔥')
      }
      return { ...prev, habits: nextHabits }
    })
  }, [])

  const deleteHabit = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }))
    toast.info('Hábito removido')
  }, [])

  // Notes
  const updateNotes = useCallback((notes: string) => {
    setData((prev) => ({
      ...prev,
      quickNotes: notes,
    }))
  }, [])

  // User and theme
  const setUserName = useCallback((userName: string) => {
    setData((prev) => ({ ...prev, userName: userName.trim() || 'Você' }))
    toast.success('Nome atualizado!')
  }, [])

  const setTheme = useCallback((theme: 'light' | 'dark') => {
    setData((prev) => ({ ...prev, theme }))
  }, [])

  const toggleTheme = useCallback(() => {
    setData((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }))
  }, [])

  // Data management
  const resetData = useCallback(() => {
    const initial = getInitialSeedData()
    setData(initial)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial))
    toast.info('Todos os dados foram redefinidos para o padrão')
  }, [])

  const importData = useCallback((imported: AppData): boolean => {
    if (
      imported &&
      typeof imported === 'object' &&
      Array.isArray(imported.tasks) &&
      Array.isArray(imported.events) &&
      Array.isArray(imported.habits)
    ) {
      setData({
        userName: imported.userName || 'Você',
        theme: imported.theme === 'dark' ? 'dark' : 'light',
        quickNotes: typeof imported.quickNotes === 'string' ? imported.quickNotes : '',
        tasks: imported.tasks,
        events: imported.events,
        habits: imported.habits,
      })
      toast.success('Dados importados com sucesso!')
      return true
    } else {
      toast.error('Arquivo JSON inválido para o Meu Dia.')
      return false
    }
  }, [])

  const exportData = useCallback(() => {
    try {
      const dataStr =
        'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2))
      const downloadAnchor = document.createElement('a')
      downloadAnchor.setAttribute('href', dataStr)
      downloadAnchor.setAttribute('download', `meu-dia-backup-${getTodayKey()}.json`)
      document.body.appendChild(downloadAnchor)
      downloadAnchor.click()
      downloadAnchor.remove()
      toast.success('Dados exportados com sucesso!')
    } catch (e) {
      console.error(e)
      toast.error('Erro ao exportar dados.')
    }
  }, [data])

  const openQuickAction = useCallback((tab: 'task' | 'event' | 'note' = 'task') => {
    setQuickActionDefaultTab(tab)
    setQuickActionOpen(true)
  }, [])

  return (
    <PlannerContext.Provider
      value={{
        data,
        selectedDate,
        setSelectedDate,
        addTask,
        updateTask,
        toggleTask,
        deleteTask,
        addEvent,
        updateEvent,
        moveEvent,
        deleteEvent,
        addHabit,
        toggleHabit,
        deleteHabit,
        updateNotes,
        setUserName,
        setTheme,
        toggleTheme,
        resetData,
        importData,
        exportData,
        quickActionOpen,
        setQuickActionOpen,
        quickActionDefaultTab,
        openQuickAction,
        taskInputRefTrigger,
        registerFocusTaskInput,
        registerFocusNotes,
        focusNotesTrigger,
      }}
    >
      {children}
    </PlannerContext.Provider>
  )
}

export const usePlanner = (): PlannerContextType => {
  const context = useContext(PlannerContext)
  if (!context) {
    throw new Error('usePlanner deve ser usado dentro de PlannerProvider')
  }
  return context
}
