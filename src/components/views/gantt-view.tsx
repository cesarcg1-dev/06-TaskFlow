"use client"

import { useMemo } from "react"
import { addDays, differenceInCalendarDays, format, startOfDay } from "date-fns"
import { useTaskStore } from "@/store/task-store"
import { flattenVisible, cn } from "@/lib/utils"
import DateMenu from "@/components/date-menu"
import type { Task } from "@/lib/types"

const STATUS_BAR: Record<string, string> = {
  todo: "bg-zinc-400 dark:bg-zinc-500",
  "in-progress": "bg-amber-400",
  done: "bg-emerald-500",
}

function taskStart(t: Task) {
  return startOfDay(new Date(t.startDate ?? t.dueDate ?? t.createdAt))
}
function taskEnd(t: Task) {
  return startOfDay(new Date(t.completedAt ?? t.dueDate ?? t.startDate ?? t.createdAt))
}

export default function GanttView() {
  const { tasks, activeProjectId, updateTask } = useTaskStore()
  const rows = useMemo(() => flattenVisible(tasks, activeProjectId ?? ""), [tasks, activeProjectId])

  const { minD, maxD, cols, step } = useMemo(() => {
    const today = startOfDay(new Date())
    let min = today
    let max = addDays(today, 13)
    for (const t of rows) {
      const s = taskStart(t)
      const e = taskEnd(t)
      if (s < min) min = s
      if (e > max) max = e
    }
    min = addDays(min, -2)
    max = addDays(max, 2)
    if (today < min) min = addDays(today, -2)
    if (today > max) max = addDays(today, 2)
    const total = differenceInCalendarDays(max, min) + 1
    const step = total > 62 ? 7 : 1
    const cols: Date[] = []
    for (let d = new Date(min); d <= max; d = addDays(d, step)) cols.push(d)
    return { minD: min, maxD: max, cols, step }
  }, [rows])

  const span = differenceInCalendarDays(maxD, minD) + 1
  const pct = (d: Date) => (differenceInCalendarDays(startOfDay(d), minD) / span) * 100

  return (
    <div className="h-full overflow-auto p-6">
      <h2 className="mb-4 text-lg font-semibold">Gantt</h2>
      <div className="min-w-[760px]">
        <div className="flex border-b border-zinc-200 pb-1 dark:border-zinc-800">
          <div className="w-64 shrink-0 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
            Tarea
          </div>
          <div className="relative flex-1">
            {cols.map((d, i) => (
              <span
                key={i}
                className="absolute top-0 whitespace-nowrap text-[10px] text-zinc-400"
                style={{ left: `${(i / cols.length) * 100}%` }}
              >
                {step === 7 ? format(d, "d MMM") : format(d, "d")}
              </span>
            ))}
          </div>
        </div>
        {rows.map((t) => {
          const left = pct(taskStart(t))
          const width = Math.max(
            ((differenceInCalendarDays(taskEnd(t), taskStart(t)) + 1) / span) * 100,
            100 / span
          )
          return (
            <div
              key={t.id}
              className="flex items-center border-b border-zinc-100 py-1 dark:border-zinc-800/50"
            >
              <div
                className="flex w-64 shrink-0 items-center gap-1 pr-2 text-sm"
                style={{ paddingLeft: t.depth * 14 }}
              >
                <span className="min-w-0 flex-1 truncate">{t.title}</span>
                <DateMenu item={t} onSave={(patch) => updateTask(t.id, patch)} />
              </div>
              <div className="relative h-6 flex-1">
                {cols.map((_, i) => (
                  <span
                    key={i}
                    className="absolute top-0 h-full w-px bg-zinc-100 dark:bg-zinc-800/60"
                    style={{ left: `${(i / cols.length) * 100}%` }}
                  />
                ))}
                <span
                  className="absolute top-0 h-full w-px bg-red-400/70"
                  style={{ left: `${pct(new Date())}%` }}
                />
                <div
                  className={cn("absolute top-1.5 h-3 rounded-full", STATUS_BAR[t.status])}
                  style={{ left: `${left}%`, width: `${width}%` }}
                  title={`${t.title} (${format(taskStart(t), "d MMM")} → ${format(taskEnd(t), "d MMM")})`}
                />
              </div>
            </div>
          )
        })}
        {rows.length === 0 && (
          <p className="py-8 text-center text-sm text-zinc-400">
            Sin tareas en este proyecto.
          </p>
        )}
      </div>
    </div>
  )
}
