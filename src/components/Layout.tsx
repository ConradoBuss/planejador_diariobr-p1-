import React, { useState } from 'react'
import { Link, useLocation, Outlet } from 'react-router-dom'
import {
  CalendarDays,
  CalendarRange,
  Settings,
  Plus,
  Flame,
  CheckCircle2,
  Menu,
  Sparkles,
  Info,
  Trash2,
  Moon,
  Sun,
  LayoutDashboard,
  Dumbbell,
} from 'lucide-react'
import { usePlanner } from '@/context/PlannerContext'
import { getTodayKey, calculateHabitStreak } from '@/types/planner'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { QuickActionModal } from './QuickActionModal'

interface LayoutProps {
  children?: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const { data, resetData, openQuickAction, toggleTheme } = usePlanner()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [clearDialogOpen, setClearDialogOpen] = useState(false)
  const [aboutDialogOpen, setAboutDialogOpen] = useState(false)

  const todayStr = getTodayKey()
  const todayTasks = data.tasks.filter((t) => t.date === todayStr)
  const completedTasksCount = todayTasks.filter((t) => t.completed).length
  const totalTasksCount = todayTasks.length
  const taskProgressPercent =
    totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0

  const todayHabitsCount = data.habits.length
  const completedHabitsCount = data.habits.filter((h) => h.completedDates.includes(todayStr)).length

  // Streak máximo atual
  const maxStreak = data.habits.reduce((max, h) => {
    const s = calculateHabitStreak(h.completedDates)
    return s > max ? s : max
  }, 0)

  const navItems = [
    {
      to: '/',
      label: 'Visão do Dia',
      icon: LayoutDashboard,
      active: location.pathname === '/',
    },
    {
      to: '/calendario',
      label: 'Calendário',
      icon: CalendarRange,
      active: location.pathname === '/calendario',
    },
    {
      to: '/treino',
      label: 'Treino',
      icon: Dumbbell,
      active: location.pathname === '/treino',
    },
    {
      to: '/configuracoes',
      label: 'Configurações',
      icon: Settings,
      active: location.pathname === '/configuracoes',
    },
  ]

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Visão do Dia'
      case '/calendario':
        return 'Calendário Semanal'
      case '/treino':
        return 'Treino'
      case '/configuracoes':
        return 'Configurações'
      default:
        return 'Meu Dia'
    }
  }

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full justify-between bg-card text-card-foreground border-r border-border">
      {/* Top Header & Logo */}
      <div>
        <div className="p-6 border-b border-border/60">
          <Link
            to="/"
            onClick={() => isMobile && setMobileMenuOpen(false)}
            className="flex items-center gap-3 group"
          >
            <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-tight text-foreground">Meu Dia</span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400">
                  PRO
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Planejador Pessoal</p>
            </div>
          </Link>
        </div>

        {/* Quick Action Button */}
        <div className="p-4">
          <button
            type="button"
            onClick={() => {
              if (isMobile) setMobileMenuOpen(false)
              openQuickAction('task')
            }}
            className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-sm transition-all hover:shadow-md hover:scale-[1.01] active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            <span>Novo Rápido</span>
          </button>
        </div>

        {/* Navigation links */}
        <nav className="px-3 py-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => isMobile && setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group ${
                  item.active
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-semibold shadow-xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60 hover:translate-x-1'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 transition-colors ${
                    item.active
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-muted-foreground group-hover:text-foreground'
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Footer summary stats */}
      <div className="p-4 border-t border-border/60 space-y-4">
        {/* Progress of the day */}
        <div className="p-3.5 rounded-xl bg-muted/40 border border-border/50 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Tarefas hoje
            </span>
            <span className="font-semibold text-foreground">
              {completedTasksCount}/{totalTasksCount} ({taskProgressPercent}%)
            </span>
          </div>
          {/* Animated Progress Bar */}
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${taskProgressPercent}%` }}
            />
          </div>

          <div className="pt-1 flex items-center justify-between text-xs font-medium border-t border-border/40">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Hábitos de hoje
            </span>
            <span className="font-semibold text-foreground">
              {completedHabitsCount}/{todayHabitsCount}
            </span>
          </div>
        </div>

        {/* User Card brief */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-sm">
              {data.userName.charAt(0).toUpperCase() || 'M'}
            </div>
            <div className="text-xs">
              <p className="font-semibold text-foreground leading-tight truncate max-w-[110px]">
                {data.userName}
              </p>
              <p className="text-muted-foreground flex items-center gap-1 text-[11px]">
                <Flame className="h-3 w-3 text-amber-500 inline" /> {maxStreak} dias streak
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
            title={data.theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
          >
            {data.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#F9FAFB] via-[#F3F4F6] to-[#EEF2F6] dark:from-[#0B0F17] dark:via-[#0F172A] dark:to-[#090D16] text-foreground font-sans antialiased">
      {/* Desktop Sidebar (fixed 260px) */}
      <aside className="hidden lg:block w-[260px] shrink-0 fixed inset-y-0 left-0 z-30 shadow-sm">
        {renderSidebarContent(false)}
      </aside>

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-h-screen lg:pl-[260px]">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 border-b border-border/80 bg-background/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            {/* Mobile burger toggle */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground"
                >
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Abrir menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-[280px]">
                {renderSidebarContent(true)}
              </SheetContent>
            </Sheet>

            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
              {getPageTitle()}
            </h1>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => openQuickAction('task')}
              className="hidden sm:flex items-center gap-1.5 rounded-xl border-border hover:border-primary text-xs font-medium h-9"
            >
              <Plus className="h-3.5 w-3.5 text-primary" />
              <span>Adicionar</span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="hidden sm:inline-flex h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground"
              title={data.theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
            >
              {data.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            {/* Profile Avatar Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="h-9 w-9 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center justify-center text-sm shadow-sm transition-transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                  {data.userName.charAt(0).toUpperCase() || 'M'}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5 shadow-xl">
                <DropdownMenuLabel className="font-normal px-2.5 py-2">
                  <p className="text-sm font-semibold text-foreground leading-none">
                    {data.userName}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">meu-dia@local</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setAboutDialogOpen(true)}
                  className="flex items-center gap-2 cursor-pointer rounded-lg text-xs"
                >
                  <Info className="h-4 w-4 text-indigo-500" />
                  <span>Sobre o App</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setClearDialogOpen(true)}
                  className="flex items-center gap-2 text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400 cursor-pointer rounded-lg text-xs"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Limpar Dados</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content View with Outlet */}
        <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {children || <Outlet />}
        </main>

        {/* Thin Footer */}
        <footer className="border-t border-border/60 py-4 px-6 text-center text-xs text-muted-foreground bg-background/50 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 justify-center">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            <span>Meu Dia — seu planejador pessoal diário</span>
          </p>
          <span className="text-[11px] font-mono text-muted-foreground/80">v1.0.0 • pt-BR</span>
        </footer>
      </div>

      {/* Quick Action Modal */}
      <QuickActionModal />

      {/* Confirm Reset Dialog */}
      <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold">
              Redefinir todos os dados?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              Esta ação restaura os dados de exemplo do Meu Dia e exclui todas as suas tarefas,
              eventos e hábitos salvos no navegador.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                resetData()
                setClearDialogOpen(false)
              }}
              className="bg-red-600 hover:bg-red-700 text-white rounded-xl"
            >
              Sim, redefinir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* About App Dialog */}
      <Dialog open={aboutDialogOpen} onOpenChange={setAboutDialogOpen}>
        <DialogContent className="sm:max-w-[420px] rounded-2xl">
          <DialogHeader className="space-y-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md mx-auto sm:mx-0">
              <CalendarDays className="h-6 w-6" />
            </div>
            <DialogTitle className="text-xl font-bold">Sobre o Meu Dia</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground space-y-2 pt-2">
              <p>
                O <strong>Meu Dia</strong> é o seu planejador pessoal completo, projetado com foco
                em clareza, produtividade e calma intencional.
              </p>
              <p>
                Todos os dados ficam 100% seguros dentro do armazenamento local do seu navegador
                (localStorage), sem necessidade de login ou servidores externos.
              </p>
              <div className="pt-2 text-xs font-mono text-indigo-600 dark:text-indigo-400">
                Design System: Indigo #4F46E5 • Amber #F59E0B
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  )
}
