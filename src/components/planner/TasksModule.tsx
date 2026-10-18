import React, { useState, useRef, useEffect } from 'react'
import { Check, Trash2, Plus, Sparkles, Filter } from 'lucide-react'
import { Priority, Task } from '@/types/planner'
import { usePlanner } from '@/context/PlannerContext'
import { Badge } from '@/components/ui/badge'

interface TasksModuleProps {
  currentDateStr: string
}

export const TasksModule: React.FC<TasksModuleProps> = ({ currentDateStr }) => {
  const { data, addTask, toggleTask, updateTask, deleteTask, registerFocusTaskInput } = usePlanner()

  const [filter, setFilter] = useState<'todas' | 'pendentes' | 'concluidas'>('todas')
  const [newTitle, setNewTitle] = useState('')
  const [newPriority, setNewPriority] = useState<Priority>('media')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState('')

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    registerFocusTaskInput(() => {
      inputRef.current?.focus()
    })
  }, [registerFocusTaskInput])

  const tasksForDay = data.tasks.filter((t) => t.date === currentDateStr)

  const filteredTasks = tasksForDay.filter((task) => {
    if (filter === 'pendentes') return !task.completed
    if (filter === 'concluidas') return task.completed
    return true
  })

  const completedCount = tasksForDay.filter((t) => t.completed).length
  const totalCount = tasksForDay.length

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    addTask(newTitle, newPriority, currentDateStr)
    setNewTitle('')
  }

  const startEditing = (task: Task) => {
    setEditingId(task.id)
    setEditingTitle(task.title)
  }

  const saveEditing = (id: string) => {
    if (editingTitle.trim()) {
      updateTask(id, { title: editingTitle.trim() })
    }
    setEditingId(null)
  }

  const getPriorityBadge = (p: Priority) => {
    switch (p) {
      case 'alta':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-700 dark:bg-red-950/80 dark:text-red-400 border border-red-200 dark:border-red-900">
            Alta
          </span>
        )
      case 'media':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-400 border border-amber-200 dark:border-amber-900">
            Média
          </span>
        )
      case 'baixa':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
            Baixa
          </span>
        )
    }
  }

  return (
    <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-xs hover:shadow-md transition-shadow duration-300 flex flex-col h-full overflow-hidden">
      {/* Module Header */}
      <div className="p-5 border-b border-border/70 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-base sm:text-lg text-foreground tracking-tight">
              Tarefas do Dia
            </h2>
            <Badge variant="secondary" className="font-mono text-xs font-semibold px-2">
              {completedCount}/{totalCount} concluídas
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Organize suas entregas prioritárias com foco e rapidez
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center bg-muted/60 p-1 rounded-xl gap-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => setFilter('todas')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              filter === 'todas'
                ? 'bg-card text-foreground font-semibold shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Todas
          </button>
          <button
            type="button"
            onClick={() => setFilter('pendentes')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              filter === 'pendentes'
                ? 'bg-card text-foreground font-semibold shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Pendentes
          </button>
          <button
            type="button"
            onClick={() => setFilter('concluidas')}
            className={`px-2.5 py-1 rounded-lg transition-all ${
              filter === 'concluidas'
                ? 'bg-card text-foreground font-semibold shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Concluídas
          </button>
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-2.5 max-h-[380px] min-h-[160px]">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-500 flex items-center justify-center mb-2">
              <Sparkles className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-foreground">
              {filter === 'concluidas'
                ? 'Nenhuma tarefa concluída ainda'
                : filter === 'pendentes'
                  ? 'Tudo em dia por aqui!'
                  : 'Nenhuma tarefa criada para este dia'}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Digite uma tarefa abaixo e aperte Enter para começar.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isEditing = editingId === task.id
            return (
              <div
                key={task.id}
                className={`group flex items-center justify-between gap-3 p-3 rounded-xl border transition-all duration-200 ${
                  task.completed
                    ? 'bg-muted/30 border-border/50 text-muted-foreground'
                    : 'bg-card border-border/80 hover:border-indigo-300 dark:hover:border-indigo-800 shadow-2xs hover:shadow-xs hover:-translate-y-0.5'
                }`}
              >
                {/* Left check & title */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {/* Custom circular checkbox with scale animation */}
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.completed ? 'Desmarcar tarefa' : 'Concluir tarefa'}
                    className={`h-5 w-5 rounded-full flex items-center justify-center transition-all duration-150 transform shrink-0 ${
                      task.completed
                        ? 'bg-emerald-500 text-white scale-100 shadow-xs'
                        : 'border-2 border-muted-foreground/40 hover:border-indigo-600 hover:scale-105 bg-background'
                    }`}
                  >
                    {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>

                  {/* Title / Inline edit */}
                  {isEditing ? (
                    <input
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onBlur={() => saveEditing(task.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEditing(task.id)
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                      autoFocus
                      className="flex-1 bg-transparent border-b border-primary text-sm font-medium text-foreground focus:outline-none"
                    />
                  ) : (
                    <span
                      onClick={() => startEditing(task)}
                      title="Clique para editar"
                      className={`text-sm font-medium truncate cursor-pointer select-none transition-all ${
                        task.completed
                          ? 'line-through text-muted-foreground/70'
                          : 'text-foreground hover:text-indigo-600 dark:hover:text-indigo-400'
                      }`}
                    >
                      {task.title}
                    </span>
                  )}
                </div>

                {/* Right priority badge & delete */}
                <div className="flex items-center gap-2 shrink-0">
                  {getPriorityBadge(task.priority)}

                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    title="Excluir tarefa"
                    className="opacity-90 sm:opacity-0 sm:group-hover:opacity-100 text-muted-foreground hover:text-red-500 p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-all duration-150"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Input section at bottom */}
      <div className="p-3.5 sm:p-4 bg-muted/20 border-t border-border/70">
        <form onSubmit={handleAddTask} className="flex items-center gap-2">
          {/* Priority selector (3 colored dots) */}
          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-background border border-border shrink-0">
            <button
              type="button"
              onClick={() => setNewPriority('alta')}
              title="Prioridade Alta (Vermelho)"
              className={`w-3.5 h-3.5 rounded-full bg-red-500 transition-all ${
                newPriority === 'alta'
                  ? 'ring-2 ring-red-400 ring-offset-1 scale-110'
                  : 'opacity-40 hover:opacity-100'
              }`}
            />
            <button
              type="button"
              onClick={() => setNewPriority('media')}
              title="Prioridade Média (Âmbar)"
              className={`w-3.5 h-3.5 rounded-full bg-amber-500 transition-all ${
                newPriority === 'media'
                  ? 'ring-2 ring-amber-400 ring-offset-1 scale-110'
                  : 'opacity-40 hover:opacity-100'
              }`}
            />
            <button
              type="button"
              onClick={() => setNewPriority('baixa')}
              title="Prioridade Baixa (Verde)"
              className={`w-3.5 h-3.5 rounded-full bg-emerald-500 transition-all ${
                newPriority === 'baixa'
                  ? 'ring-2 ring-emerald-400 ring-offset-1 scale-110'
                  : 'opacity-40 hover:opacity-100'
              }`}
            />
          </div>

          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text"
              placeholder="Adicionar nova tarefa..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-2xs"
            />
          </div>

          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="h-10 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-medium text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Adicionar</span>
          </button>
        </form>
      </div>
    </div>
  )
}
