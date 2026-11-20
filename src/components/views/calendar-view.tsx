"use client"

import { useMemo, useState } from "react"
import { addDays, addMonths, format, isSameMonth, startOfMonth, startOfWeek } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useTaskStore } from "@/store/task-store"
import { cn } from "@/lib/utils"
import DateMenu from "@/components/date-menu"
import type { Task } from "@/lib/types"

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]

export default function CalendarView() {
  const { tasks, activeProjectId, projects, updateTask } = useTaskStore()
  const [month, setMonth] = useState(() => startOfMonth(new Date()))

  const days = useMemo(() => {
    const s = startOfWeek(month, { weekStartsOn: 1 })
    return Array.from({ length: 42 }, (_, i) => addDays(s, i))
  }, [month])

  const byDay = useMemo(() => {
    const m = new Map<string, Task[]>()
    for (const t of tasks) {
      if (t.projectId !== activeProjectId || !t.dueDate) continue
      const k = t.dueDate.slice(0, 10)
      m.set(k, [...(m.get(k) ?? []), t])
    }
    return m
  }, [tasks, activeProjectId])

  const colorOf = (t: Task) =>
    projects.find((p) => p.id === t.projectId)?.color ?? "#6366f1"

  return (
    <div className="flex h-full flex-col p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold capitalize">{format(month, "MMMM yyyy")}</h2>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMonth(addMonths(month, -1))}
            className="rounded-md p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setMonth(startOfMonth(new Date()))}
            className="rounded-md px-2 py-1 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Hoy
          </button>
          <button
            onClick={() => setMonth(addMonths(month, 1))}
            className="rounded-md p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        className="grid flex-1 grid-cols-7 gap-px overflow-hidden rounded-lg border border-zinc-200 bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-800"
      >
        {WEEKDAYS.map((d) => (
          <div
            key={d}
            className="bg-zinc-50 px-2 py-1 text-center text-[11px] font-semibold uppercase tracking-wide text-zinc-400 dark:bg-zinc-900"
          >
            {d}
          </div>
        ))}
        {days.map((d) => {
          const key = format(d, "yyyy-MM-dd")
          const items = byDay.get(key) ?? []
          const isToday = key === format(new Date(), "yyyy-MM-dd")
          return (
            <div
              key={key}
              className={cn(
                "flex min-h-0 flex-col gap-0.5 overflow-hidden bg-white p-1 dark:bg-zinc-950",
                !isSameMonth(d, month) && "opacity-40"
              )}
            >
              <span
                className={cn(
                  "self-start rounded-full px-1.5 text-xs",
                  isToday && "bg-indigo-600 font-bold text-white"
                )}
              >
                {format(d, "d")}
              </span>
              {items.slice(0, 3).map((t) => (
                <div
                  key={t.id}
                  title={t.title}
                  className="flex items-center gap-1 truncate rounded bg-zinc-100 px-1 py-0.5 text-[11px] dark:bg-zinc-800/80"
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ background: colorOf(t) }}
                  />
                  <span className={cn("min-w-0 flex-1 truncate", t.status === "done" && "line-through opacity-60")}>
                    {t.title}
                  </span>
                  <DateMenu item={t} onSave={(patch) => updateTask(t.id, patch)} />
                </div>
              ))}
              {items.length > 3 && (
                <span className="px-1 text-[10px] text-zinc-400">+{items.length - 3} más</span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
