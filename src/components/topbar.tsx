"use client"

import { BarChart3, CalendarDays, LayoutGrid, ListTree, Moon, Sun, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { View } from "@/components/app"

const TABS: { id: View; label: string; icon: LucideIcon }[] = [
  { id: "tree", label: "Árbol", icon: ListTree },
  { id: "kanban", label: "Kanban", icon: LayoutGrid },
  { id: "gantt", label: "Gantt", icon: BarChart3 },
  { id: "calendar", label: "Calendario", icon: CalendarDays },
]

interface TopBarProps {
  view: View
  setView: (v: View) => void
  dark: boolean
  onToggleDark: () => void
}

export default function TopBar({ view, setView, dark, onToggleDark }: TopBarProps) {
  return (
    <header className="flex items-center justify-between border-b border-zinc-200 px-4 py-2 dark:border-zinc-800">
      <nav className="flex gap-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setView(id)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition",
              view === id
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </nav>
      <button
        onClick={onToggleDark}
        title={dark ? "Modo claro" : "Modo oscuro"}
        className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
      >
        {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </header>
  )
}
