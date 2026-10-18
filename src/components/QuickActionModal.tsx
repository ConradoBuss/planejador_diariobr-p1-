import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Priority, SCHEDULE_HOURS, getTodayKey } from '@/types/planner'
import { usePlanner } from '@/context/PlannerContext'
import { CheckSquare, Calendar, StickyNote, Plus, Flame } from 'lucide-react'

export const QuickActionModal: React.FC = () => {
  const {
    quickActionOpen,
    setQuickActionOpen,
    quickActionDefaultTab,
    addTask,
    addEvent,
    addHabit,
    updateNotes,
    data,
  } = usePlanner()

  const [currentTab, setCurrentTab] = useState<'task' | 'event' | 'note' | 'habit'>(
    quickActionDefaultTab,
  )

  // Sync tab when opening
  React.useEffect(() => {
    if (quickActionOpen) {
      setCurrentTab(quickActionDefaultTab)
    }
  }, [quickActionOpen, quickActionDefaultTab])

  // Task form state
  const [taskTitle, setTaskTitle] = useState('')
  const [taskPriority, setTaskPriority] = useState<Priority>('media')

  // Event form state
  const [eventTitle, setEventTitle] = useState('')
  const [eventTime, setEventTime] = useState('09:00')

  // Habit form state
  const [habitName, setHabitName] = useState('')

  // Note text state
  const [noteAppend, setNoteAppend] = useState('')

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskTitle.trim()) return
    addTask(taskTitle, taskPriority, getTodayKey())
    setTaskTitle('')
    setQuickActionOpen(false)
  }

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault()
    if (!eventTitle.trim()) return
    addEvent(eventTitle, eventTime, getTodayKey())
    setEventTitle('')
    setQuickActionOpen(false)
  }

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!habitName.trim()) return
    addHabit(habitName)
    setHabitName('')
    setQuickActionOpen(false)
  }

  const handleAppendNote = (e: React.FormEvent) => {
    e.preventDefault()
    if (!noteAppend.trim()) return
    const updated = data.quickNotes
      ? `${data.quickNotes}\n• ${noteAppend.trim()}`
      : `• ${noteAppend.trim()}`
    updateNotes(updated)
    setNoteAppend('')
    setQuickActionOpen(false)
  }

  return (
    <Dialog open={quickActionOpen} onOpenChange={setQuickActionOpen}>
      <DialogContent className="sm:max-w-[480px] p-6 rounded-2xl bg-card border-border shadow-2xl animate-fade-in-up">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-xl font-bold flex items-center gap-2 text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <Plus className="h-4 w-4" />
            </span>
            Novo Rápido
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Adicione um item rapidamente ao seu dia para manter o ritmo.
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={currentTab}
          onValueChange={(val) => setCurrentTab(val as 'task' | 'event' | 'note' | 'habit')}
          className="mt-4"
        >
          <TabsList className="grid grid-cols-4 w-full h-10 p-1 bg-muted/60 rounded-xl">
            <TabsTrigger
              value="task"
              className="text-xs font-medium rounded-lg data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm flex items-center justify-center gap-1.5"
            >
              <CheckSquare className="h-3.5 w-3.5" />
              <span>Tarefa</span>
            </TabsTrigger>
            <TabsTrigger
              value="event"
              className="text-xs font-medium rounded-lg data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm flex items-center justify-center gap-1.5"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Evento</span>
            </TabsTrigger>
            <TabsTrigger
              value="habit"
              className="text-xs font-medium rounded-lg data-[state=active]:bg-card data-[state=active]:text-amber-500 data-[state=active]:shadow-sm flex items-center justify-center gap-1.5"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>Hábito</span>
            </TabsTrigger>
            <TabsTrigger
              value="note"
              className="text-xs font-medium rounded-lg data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm flex items-center justify-center gap-1.5"
            >
              <StickyNote className="h-3.5 w-3.5" />
              <span>Nota</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB TAREFA */}
          <TabsContent value="task" className="mt-4 space-y-4 focus-visible:outline-none">
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="task-title" className="text-sm font-medium">
                  Título da tarefa
                </Label>
                <Input
                  id="task-title"
                  placeholder="O que você precisa realizar hoje?"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  autoFocus
                  className="rounded-xl border-border focus-visible:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Prioridade</Label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setTaskPriority('alta')}
                    className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                      taskPriority === 'alta'
                        ? 'border-red-500 bg-red-500/10 text-red-600 dark:text-red-400 ring-2 ring-red-500/20'
                        : 'border-border hover:bg-muted/50 text-muted-foreground'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                    Alta
                  </button>
                  <button
                    type="button"
                    onClick={() => setTaskPriority('media')}
                    className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                      taskPriority === 'media'
                        ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-2 ring-amber-500/20'
                        : 'border-border hover:bg-muted/50 text-muted-foreground'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    Média
                  </button>
                  <button
                    type="button"
                    onClick={() => setTaskPriority('baixa')}
                    className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                      taskPriority === 'baixa'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/20'
                        : 'border-border hover:bg-muted/50 text-muted-foreground'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    Baixa
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setQuickActionOpen(false)}
                  className="rounded-xl"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={!taskTitle.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
                >
                  Adicionar Tarefa
                </Button>
              </div>
            </form>
          </TabsContent>

          {/* TAB EVENTO */}
          <TabsContent value="event" className="mt-4 space-y-4 focus-visible:outline-none">
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="event-title" className="text-sm font-medium">
                  Título do compromisso
                </Label>
                <Input
                  id="event-title"
                  placeholder="Ex: Reunião de equipe, Almoço com cliente"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  autoFocus
                  className="rounded-xl border-border focus-visible:ring-primary"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="event-time" className="text-sm font-medium">
                  Horário
                </Label>
                <select
                  id="event-time"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-border bg-card font-mono text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {SCHEDULE_HOURS.map((hr) => (
                    <option key={hr} value={hr}>
                      {hr} - {hr.split(':')[0]}:59
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setQuickActionOpen(false)}
                  className="rounded-xl"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={!eventTitle.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
                >
                  Agendar Evento
                </Button>
              </div>
            </form>
          </TabsContent>

          {/* TAB HÁBITO */}
          <TabsContent value="habit" className="mt-4 space-y-4 focus-visible:outline-none">
            <form onSubmit={handleCreateHabit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="habit-title" className="text-sm font-medium">
                  Nome do hábito diário
                </Label>
                <Input
                  id="habit-title"
                  placeholder="Ex: Ler 20 páginas, Meditar 10 min..."
                  value={habitName}
                  onChange={(e) => setHabitName(e.target.value)}
                  autoFocus
                  className="rounded-xl border-border focus-visible:ring-primary"
                />
              </div>

              <p className="text-xs text-muted-foreground">
                Hábitos diários monitoram sua sequência (streak) ao longo do tempo.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setQuickActionOpen(false)}
                  className="rounded-xl"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={!habitName.trim()}
                  className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow-sm"
                >
                  Criar Hábito
                </Button>
              </div>
            </form>
          </TabsContent>

          {/* TAB NOTA */}
          <TabsContent value="note" className="mt-4 space-y-4 focus-visible:outline-none">
            <form onSubmit={handleAppendNote} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="note-text" className="text-sm font-medium">
                  Adicionar às Notas Rápidas
                </Label>
                <Textarea
                  id="note-text"
                  placeholder="Escreva um ponto importante para anexar..."
                  value={noteAppend}
                  onChange={(e) => setNoteAppend(e.target.value)}
                  rows={4}
                  autoFocus
                  className="rounded-xl border-border focus-visible:ring-primary"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setQuickActionOpen(false)}
                  className="rounded-xl"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={!noteAppend.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm"
                >
                  Anexar Nota
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
