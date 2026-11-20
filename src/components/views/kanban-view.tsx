"use client"

import { format } from "date-fns"
import { Plus } from "lucide-react"
import { useTaskStore, MAX_DEPTH } from "@/store/task-store"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import DateMenu from "@/components/date-menu"
import type { TaskStatus } from "@/lib/types"

const COLUMNS: { status: TaskStatus; label: string; dot: string }[] = [
  { status: "todo", label: "Por hacer", dot: "bg-zinc-400" },
  { status: "in-progress", label: "En progreso", dot: "bg-amber-400" },
  { status: "done", label: "Hecho", dot: "bg-emerald-500" },
]

export default function KanbanView() {
  const { tasks, activeProjectId, updateTask, addTask } = useTaskStore()
  const projectTasks = tasks.filter((t) => t.projectId === activeProjectId)

  return (
    <div className="flex h-full gap-4 overflow-x-auto p-6">
      {COLUMNS.map((col) => {
        const items = projectTasks.filter((t) => t.status === col.status)
        return (
          <section
            key={col.status}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              const id = e.dataTransfer.getData("text/plain")
              if (id) updateTask(id, { status: col.status })
            }}
            className="flex w-72 shrink-0 flex-col rounded-xl bg-zinc-100 p-2 dark:bg-zinc-900"
          >
            <header className="flex items-center gap-2 px-2 py-1.5">
              <span className={cn("h-2 w-2 rounded-full", col.dot)} />
              <span className="text-sm font-semibold">{col.label}</span>
              <span className="ml-auto text-xs text-zinc-400">{items.length}</span>
            </header>
            <div className="flex-1 space-y-2 overflow-y-auto p-1">
              {items.map((t) => (
                <Card
                  key={t.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", t.id)
                    e.dataTransfer.effectAllowed = "move"
                  }}
                  className="cursor-grab p-2.5 transition hover:shadow-md active:cursor-grabbing"
                >
                  <div className="flex items-start gap-1">
                    {t.depth > 0 && (
                      <span className="select-none pt-0.5 text-[10px] leading-4 text-zinc-400">
                        {"›".repeat(Math.min(t.depth, MAX_DEPTH))}
                      </span>
                    )}
                    <p
                      className={cn(
                        "flex-1 text-sm",
                        t.status === "done" && "text-zinc-400 line-through"
                      )}
                    >
                      {t.title}
                    </p>
                    <DateMenu item={t} onSave={(patch) => updateTask(t.id, patch)} />
                  </div>
                  {t.dueDate && (
                    <Badge variant="secondary" className="mt-1.5 text-[10px]">
                      {format(new Date(t.dueDate), "d MMM")}
                    </Badge>
                  )}
                </Card>
              ))}
            </div>
            <button
              onClick={async () => {
                const id = await addTask(null)
                if (id) updateTask(id, { status: col.status })
              }}
              className="mt-1 flex items-center justify-center gap-1 rounded-md py-1.5 text-sm text-zinc-500 transition hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" /> Añadir
            </button>
          </section>
        )
      })}
    </div>
  )
}
