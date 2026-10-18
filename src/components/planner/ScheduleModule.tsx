import React, { useState, useEffect } from 'react'
import { Plus, Check, X, Pencil, Trash2, Clock, MoveVertical } from 'lucide-react'
import { CalendarEvent, SCHEDULE_HOURS } from '@/types/planner'
import { usePlanner } from '@/context/PlannerContext'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface ScheduleModuleProps {
  currentDateStr: string
}

export const ScheduleModule: React.FC<ScheduleModuleProps> = ({ currentDateStr }) => {
  const { data, addEvent, updateEvent, moveEvent, deleteEvent } = usePlanner()

  const [creatingHour, setCreatingHour] = useState<string | null>(null)
  const [newTitle, setNewTitle] = useState('')

  // Popover state for editing
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [popoverOpen, setPopoverOpen] = useState(false)

  // Drag and drop state
  const [draggedEventId, setDraggedEventId] = useState<string | null>(null)
  const [dropTargetHour, setDropTargetHour] = useState<string | null>(null)

  // Dynamic "now" indicator
  const [currentMinutesRatio, setCurrentMinutesRatio] = useState<number | null>(null)

  useEffect(() => {
    const updateNowIndicator = () => {
      const now = new Date()
      const hour = now.getHours()
      const minutes = now.getMinutes()

      // Active between 06:00 and 23:00
      if (hour >= 6 && hour < 23) {
        // 17 hours from 06:00 to 23:00
        const totalMinutesFrom6 = (hour - 6) * 60 + minutes
        const ratio = (totalMinutesFrom6 / (17 * 60)) * 100
        setCurrentMinutesRatio(ratio)
      } else {
        setCurrentMinutesRatio(null)
      }
    }

    updateNowIndicator()
    const interval = setInterval(updateNowIndicator, 60000)
    return () => clearInterval(interval)
  }, [])

  const eventsForDay = data.events.filter((e) => e.date === currentDateStr)

  const handleCreate = (hour: string) => {
    if (!newTitle.trim()) return
    addEvent(newTitle.trim(), hour, currentDateStr)
    setNewTitle('')
    setCreatingHour(null)
  }

  const handleDragStart = (e: React.DragEvent, eventId: string) => {
    setDraggedEventId(eventId)
    e.dataTransfer.setData('text/plain', eventId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, hour: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dropTargetHour !== hour) {
      setDropTargetHour(hour)
    }
  }

  const handleDrop = (e: React.DragEvent, targetHour: string) => {
    e.preventDefault()
    setDropTargetHour(null)
    const eventId = e.dataTransfer.getData('text/plain') || draggedEventId
    if (eventId) {
      moveEvent(eventId, targetHour, currentDateStr)
    }
    setDraggedEventId(null)
  }

  const handleDragEnd = () => {
    setDraggedEventId(null)
    setDropTargetHour(null)
  }

  const openEditPopover = (event: CalendarEvent) => {
    setSelectedEvent(event)
    setEditingTitle(event.title)
    setPopoverOpen(true)
  }

  const savePopoverEdit = () => {
    if (selectedEvent && editingTitle.trim()) {
      updateEvent(selectedEvent.id, { title: editingTitle.trim() })
    }
    setPopoverOpen(false)
  }

  return (
    <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-xs hover:shadow-md transition-shadow duration-300 flex flex-col h-full overflow-hidden">
      {/* Module Header */}
      <div className="p-5 border-b border-border/70 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-base sm:text-lg text-foreground tracking-tight flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
            Agenda do Dia
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Slots horários das 06:00 às 22:00. Clique em Livre para criar ou arraste para
            reposicionar.
          </p>
        </div>
        <span className="text-xs font-mono text-muted-foreground font-medium px-2 py-1 rounded-md bg-muted/60">
          {eventsForDay.length} agendados
        </span>
      </div>

      {/* Schedule Grid with red now indicator */}
      <div className="flex-1 p-3 sm:p-5 overflow-y-auto max-h-[500px] relative space-y-2">
        {/* Red NOW line */}
        {currentMinutesRatio !== null && (
          <div
            className="absolute left-0 right-0 z-10 pointer-events-none flex items-center transition-all duration-300"
            style={{ top: `${Math.min(Math.max(currentMinutesRatio, 2), 98)}%` }}
          >
            <div className="h-2.5 w-2.5 rounded-full bg-red-500 shadow-sm ml-2 animate-pulse" />
            <div className="h-[2px] flex-1 bg-red-500/80 shadow-xs" />
            <span className="text-[9px] font-mono font-bold bg-red-500 text-white px-1.5 py-0.5 rounded-l-md uppercase">
              Agora
            </span>
          </div>
        )}

        {SCHEDULE_HOURS.map((hour) => {
          const event = eventsForDay.find((e) => e.time === hour)
          const isCreating = creatingHour === hour
          const isDropTarget = dropTargetHour === hour

          return (
            <div
              key={hour}
              onDragOver={(e) => handleDragOver(e, hour)}
              onDrop={(e) => handleDrop(e, hour)}
              className={`flex items-center gap-3 p-1.5 rounded-xl transition-all duration-150 min-h-[46px] ${
                isDropTarget ? 'bg-indigo-50 dark:bg-indigo-950/40 ring-2 ring-indigo-400' : ''
              }`}
            >
              {/* Hour in JetBrains Mono font */}
              <div className="w-14 shrink-0 font-mono text-xs font-semibold text-muted-foreground pl-1">
                {hour}
              </div>

              {/* Slot Area */}
              <div className="flex-1 min-w-0">
                {event ? (
                  // Event Card (Primary colored, draggable, elevated hover)
                  <div
                    draggable
                    onDragStart={(e) => handleDragStart(e, event.id)}
                    onDragEnd={handleDragEnd}
                    onClick={() => openEditPopover(event)}
                    className="group relative flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-600 text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-grab active:cursor-grabbing"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <MoveVertical className="h-3.5 w-3.5 text-indigo-200 opacity-60 group-hover:opacity-100 shrink-0" />
                      <span className="text-xs sm:text-sm font-medium tracking-tight truncate">
                        {event.title}
                      </span>
                    </div>

                    {/* Quick action buttons on hover */}
                    <div
                      className="flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => openEditPopover(event)}
                        title="Editar evento"
                        className="p-1 rounded-md hover:bg-indigo-700 text-indigo-100 transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEvent(event.id)}
                        title="Excluir evento"
                        className="p-1 rounded-md hover:bg-red-500/80 text-indigo-100 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : isCreating ? (
                  // Inline creation input
                  <div className="flex items-center gap-2 p-1 bg-background border border-indigo-500/50 rounded-xl shadow-xs animate-fade-in">
                    <input
                      type="text"
                      placeholder="Título do compromisso..."
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreate(hour)
                        if (e.key === 'Escape') setCreatingHour(null)
                      }}
                      autoFocus
                      className="flex-1 bg-transparent px-2.5 py-1 text-xs sm:text-sm text-foreground focus:outline-none placeholder:text-muted-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => handleCreate(hour)}
                      disabled={!newTitle.trim()}
                      className="p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreatingHour(null)}
                      className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  // Empty slot with phantom "Livre"
                  <button
                    type="button"
                    onClick={() => {
                      setCreatingHour(hour)
                      setNewTitle('')
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-dashed border-border/70 hover:border-indigo-400 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 text-muted-foreground/60 hover:text-indigo-600 dark:hover:text-indigo-300 transition-all text-xs group"
                  >
                    <span className="font-sans font-medium tracking-wide">Livre</span>
                    <span className="opacity-0 group-hover:opacity-100 flex items-center gap-1 font-sans text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      <Plus className="h-3 w-3" /> Agendar
                    </span>
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Popover de edição de evento existente */}
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <span className="hidden" />
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4 rounded-2xl shadow-xl">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Editar Horário ({selectedEvent?.time})
              </span>
              <button
                type="button"
                onClick={() => {
                  if (selectedEvent) deleteEvent(selectedEvent.id)
                  setPopoverOpen(false)
                }}
                className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" /> Excluir
              </button>
            </div>
            <Input
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              placeholder="Título do compromisso"
              onKeyDown={(e) => {
                if (e.key === 'Enter') savePopoverEdit()
              }}
              className="rounded-xl text-sm"
              autoFocus
            />
            <div className="flex justify-end gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPopoverOpen(false)}
                className="rounded-xl text-xs"
              >
                Cancelar
              </Button>
              <Button
                size="sm"
                onClick={savePopoverEdit}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs"
              >
                Salvar
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
