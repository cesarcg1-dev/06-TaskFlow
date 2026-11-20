"use client"

import { useEffect, useRef, useState, type DragEvent } from "react"
import { Check, ChevronRight, GripVertical, Plus, Trash2 } from "lucide-react"
import { useTaskStore, type DropZone } from "@/store/task-store"
import { cn, getChildren, subtreeStats } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import DateMenu from "@/components/date-menu"
import type { Task } from "@/lib/types"

interface NodeProps {
  task: Task
  dragId: string | null
  setDragId: (id: string | null) => void
  drop: { id: string; zone: DropZone } | null
  setDrop: (d: { id: string; zone: DropZone } | null) => void
  editing: string | null
  setEditing: (id: string | null) => void
  onAddSubtask: (parentId: string) => void
}

function TreeNode({
  task,
  dragId,
  setDragId,
  drop,
  setDrop,
  editing,
  setEditing,
  onAddSubtask,
}: NodeProps) {
  const { tasks, activeProjectId, updateTask, deleteTask, toggleCollapsed, moveTask } =
    useTaskStore()
  const children = getChildren(tasks, task.id, activeProjectId ?? "")
  const hasChildren = children.length > 0
  const stats = hasChildren ? subtreeStats(tasks, task.id) : null
  const progress = stats && stats.total > 0 ? stats.done / stats.total : 0
  const isDropInside = drop?.id === task.id && drop.zone === "inside"
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing === task.id) inputRef.current?.select()
  }, [editing, task.id])

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!dragId || dragId === task.id) return
    e.preventDefault()
    e.stopPropagation()
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const y = e.clientY - rect.top
    const zone: DropZone =
      y < rect.height * 0.25 ? "before" : y > rect.height * 0.75 ? "after" : "inside"
    if (drop?.id !== task.id || drop.zone !== zone) setDrop({ id: task.id, zone })
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (dragId && drop && drop.id === task.id) moveTask(dragId, task.id, drop.zone)
    setDragId(null)
    setDrop(null)
  }

  const sharedProps = { dragId, setDragId, drop, setDrop, editing, setEditing, onAddSubtask }

  return (
    <li>
      <div
        draggable={editing !== task.id}
        onDragStart={(e) => {
          setDragId(task.id)
          e.dataTransfer.effectAllowed = "move"
        }}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragEnd={() => {
          setDragId(null)
          setDrop(null)
        }}
        style={{ marginLeft: task.depth * 22 }}
        className={cn(
          "group relative flex items-center gap-1 rounded-md border border-transparent px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800/60",
          isDropInside && "border-dashed border-indigo-400 bg-indigo-50 dark:bg-indigo-500/10",
          drop?.id === task.id && drop.zone === "before" && "border-t-2 border-t-indigo-400",
          drop?.id === task.id && drop.zone === "after" && "border-b-2 border-b-indigo-400",
          dragId === task.id && "opacity-40"
        )}
      >
        <GripVertical className="h-4 w-4 shrink-0 text-zinc-300 opacity-0 transition group-hover:opacity-100 dark:text-zinc-600" />
        {hasChildren ? (
          <button
            onClick={() => toggleCollapsed(task.id)}
            title={task.collapsed ? "Expandir" : "Colapsar"}
            className="rounded p-0.5 hover:bg-zinc-200 dark:hover:bg-zinc-700"
          >
            <ChevronRight
              className={cn("h-4 w-4 transition-transform", !task.collapsed && "rotate-90")}
            />
          </button>
        ) : (
          <span className="w-5 shrink-0" />
        )}
        <button
          onClick={() => updateTask(task.id, { status: task.status === "done" ? "todo" : "done" })}
          title={task.status === "done" ? "Marcar pendiente" : "Marcar hecha"}
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition",
            task.status === "done"
              ? "border-emerald-500 bg-emerald-500 text-white"
              : "border-zinc-300 hover:border-emerald-400 dark:border-zinc-600"
          )}
        >
          {task.status === "done" && <Check className="h-3 w-3" />}
        </button>
        {editing === task.id ? (
          <input
            ref={inputRef}
            autoFocus
            defaultValue={task.title}
            className="flex-1 rounded border border-indigo-400 bg-transparent px-1 py-0.5 text-sm outline-none"
            onBlur={(e) => {
              const v = e.target.value.trim()
              updateTask(task.id, { title: v || task.title })
              setEditing(null)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur()
              if (e.key === "Escape") setEditing(null)
            }}
          />
        ) : (
          <span
            onDoubleClick={() => setEditing(task.id)}
            title="Doble clic para renombrar"
            className={cn(
              "flex-1 cursor-default truncate text-sm",
              task.status === "done" && "text-zinc-400 line-through"
            )}
          >
            {task.title}
          </span>
        )}
        {hasChildren && stats && (
          <span className="hidden items-center gap-2 sm:flex">
            <Progress value={progress} />
            <span className="text-xs text-zinc-400">
              {stats.done}/{stats.total}
            </span>
          </span>
        )}
        <div className="flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
          <DateMenu item={task} onSave={(patch) => updateTask(task.id, patch)} />
          <button
            onClick={() => onAddSubtask(task.id)}
            title="Añadir subtarea"
            className="rounded p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              if (confirm("¿Eliminar esta tarea y todas sus subtareas?")) deleteTask(task.id)
            }}
            title="Eliminar rama completa"
            className="rounded p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700"
          >
            <Trash2 className="h-4 w-4 text-zinc-400 hover:text-red-500" />
          </button>
        </div>
      </div>
      {hasChildren && !task.collapsed && (
        <ul>
          {children.map((c) => (
            <TreeNode key={c.id} task={c} {...sharedProps} />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function TreeView() {
  const { tasks, activeProjectId, addTask } = useTaskStore()
  const roots = getChildren(tasks, null, activeProjectId ?? "")
  const [dragId, setDragId] = useState<string | null>(null)
  const [drop, setDrop] = useState<{ id: string; zone: DropZone } | null>(null)
  const [editing, setEditing] = useState<string | null>(null)

  const handleAdd = async (parentId: string | null) => {
    const id = await addTask(parentId)
    if (id) setEditing(id)
  }

  const sharedProps = {
    dragId,
    setDragId,
    drop,
    setDrop,
    editing,
    setEditing,
    onAddSubtask: (pid: string) => {
      handleAdd(pid)
    },
  }

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Vista de árbol</h2>
          <Button size="sm" onClick={() => handleAdd(null)}>
            <Plus className="h-4 w-4" /> Añadir tarea
          </Button>
        </div>
        {roots.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-300 py-10 text-center text-sm text-zinc-400 dark:border-zinc-700">
            Sin tareas aún. Pulsa «Añadir tarea» para empezar.
          </p>
        ) : (
          <ul>
            {roots.map((t) => (
              <TreeNode key={t.id} task={t} {...sharedProps} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
