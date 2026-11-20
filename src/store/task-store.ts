"use client"

import { create } from "zustand"
import { db } from "@/lib/db"
import type { Project, Task } from "@/lib/types"
import { getChildren, getSubtreeIds, subtreeHeight } from "@/lib/utils"

// profundidad 0-9 = 10 niveles de tareas
export const MAX_DEPTH = 9

export type DropZone = "before" | "after" | "inside"

interface TaskState {
  loaded: boolean
  projects: Project[]
  tasks: Task[]
  activeProjectId: string | null
  init: () => Promise<void>
  refresh: () => Promise<void>
  addProject: (name: string) => Promise<void>
  selectProject: (id: string) => void
  addTask: (parentId: string | null, title?: string) => Promise<string>
  updateTask: (id: string, patch: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  toggleCollapsed: (id: string) => Promise<void>
  moveTask: (draggedId: string, targetId: string, zone: DropZone) => Promise<void>
  exportData: () => Promise<void>
  importData: (json: string) => Promise<void>
}

function uuid() {
  return crypto.randomUUID()
}

// Datos de ejemplo para el primer arranque (incluye una rama de 6 niveles dentro del límite de 10)
const DAY = 86400000
function seedTasks(projectId: string): Task[] {
  const now = Date.now()
  const d = (offset: number) => new Date(now + offset * DAY).toISOString().slice(0, 10)
  const mk = (
    id: string,
    parentId: string | null,
    depth: number,
    order: number,
    title: string,
    extra: Partial<Task> = {}
  ): Task => ({
    id,
    projectId,
    parentId,
    depth,
    order,
    title,
    status: "todo",
    startDate: null,
    dueDate: null,
    collapsed: false,
    createdAt: now,
    ...extra,
  })
  return [
    mk("s1", null, 0, 0, "Planificar lanzamiento"),
    mk("s1a", "s1", 1, 0, "Definir alcance y objetivos"),
    mk("s1a1", "s1a", 2, 0, "Escribir documento de requisitos", { dueDate: d(3) }),
    mk("s1a2", "s1a", 2, 1, "Revisar con el equipo", { dueDate: d(5) }),
    mk("s1b", "s1", 1, 1, "Crear wireframes", { startDate: d(2), dueDate: d(7), status: "in-progress" }),
    mk("s2", null, 0, 1, "Preparar presentación", { startDate: d(4), dueDate: d(9) }),
    mk("s3", null, 0, 2, "Comprar dominio", { dueDate: d(1), status: "done" }),
    mk("s4", null, 0, 3, "Definir identidad visual"),
    mk("s4a", "s4", 1, 0, "Elegir paleta de colores"),
    mk("s4a1", "s4a", 2, 0, "Probar combinaciones en la app"),
    mk("s4a1a", "s4a1", 3, 0, "Ajustar contraste en modo oscuro"),
    mk("s4a1a1", "s4a1a", 4, 0, "Validar accesibilidad"),
    mk("s4a1a1a", "s4a1a1", 5, 0, "Capturas de evidencia"),
  ]
}

export const useTaskStore = create<TaskState>()((set, get) => ({
  loaded: false,
  projects: [],
  tasks: [],
  activeProjectId: null,

  init: async () => {
    let projects = await db.projects.toArray()
    if (projects.length === 0) {
      const proj: Project = { id: uuid(), name: "Personal", color: "#6366f1", createdAt: Date.now() }
      await db.projects.add(proj)
      await db.tasks.bulkAdd(seedTasks(proj.id))
      projects = [proj]
    }
    const tasks = await db.tasks.toArray()
    set({ projects, tasks, activeProjectId: projects[0].id, loaded: true })
  },

  refresh: async () => {
    set({ tasks: await db.tasks.toArray(), projects: await db.projects.toArray() })
  },

  addProject: async (name) => {
    const colors = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7"]
    const proj: Project = {
      id: uuid(),
      name,
      color: colors[get().projects.length % colors.length],
      createdAt: Date.now(),
    }
    await db.projects.add(proj)
    set((s) => ({ projects: [...s.projects, proj], activeProjectId: proj.id }))
  },

  selectProject: (id) => set({ activeProjectId: id }),

  addTask: async (parentId, title = "Nueva tarea") => {
    const { tasks, activeProjectId } = get()
    if (!activeProjectId) return ""
    const parent = parentId ? tasks.find((t) => t.id === parentId) : null
    const depth = parent ? parent.depth + 1 : 0
    if (depth > MAX_DEPTH) return ""
    const siblings = getChildren(tasks, parentId, activeProjectId)
    const task: Task = {
      id: uuid(),
      projectId: activeProjectId,
      parentId,
      title,
      status: "todo",
      startDate: null,
      dueDate: null,
      order: siblings.length,
      depth,
      collapsed: false,
      createdAt: Date.now(),
    }
    await db.tasks.add(task)
    if (parent?.collapsed) await db.tasks.update(parentId!, { collapsed: false })
    await get().refresh()
    return task.id
  },

  updateTask: async (id, patch) => {
    await db.tasks.update(id, patch)
    set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) }))
  },

  deleteTask: async (id) => {
    const ids = getSubtreeIds(get().tasks, id)
    await db.tasks.bulkDelete(ids)
    set((s) => ({ tasks: s.tasks.filter((t) => !ids.includes(t.id)) }))
  },

  toggleCollapsed: async (id) => {
    const t = get().tasks.find((x) => x.id === id)
    if (!t) return
    await db.tasks.update(id, { collapsed: !t.collapsed })
    set((s) => ({ tasks: s.tasks.map((x) => (x.id === id ? { ...x, collapsed: !x.collapsed } : x)) }))
  },

  moveTask: async (draggedId, targetId, zone) => {
    const { tasks } = get()
    const dragged = tasks.find((t) => t.id === draggedId)
    const target = tasks.find((t) => t.id === targetId)
    if (!dragged || !target || draggedId === targetId) return
    if (getSubtreeIds(tasks, draggedId).includes(targetId)) return // no dentro de sí mismo

    let newParentId: string | null = target.parentId
    let newOrder = target.order

    if (zone === "inside") {
      // límite de 10 niveles: depth del hijo + altura del subárbol arrastrado
      if (target.depth + 1 + subtreeHeight(tasks, draggedId) > MAX_DEPTH) return
      newParentId = target.id
      newOrder = tasks.filter((t) => t.parentId === target.id).length
    } else {
      // como hermano, la raíz arrastrada queda en la profundidad del destino
      if (target.depth + subtreeHeight(tasks, draggedId) > MAX_DEPTH) return
      const siblings = getChildren(tasks, target.parentId, target.projectId).filter((t) => t.id !== draggedId)
      const idx = siblings.findIndex((t) => t.id === targetId)
      const insertAt = zone === "before" ? idx : idx + 1
      siblings.splice(insertAt, 0, dragged)
      for (let i = 0; i < siblings.length; i++) await db.tasks.update(siblings[i].id, { order: i })
      newOrder = insertAt
    }

    const newDepth = newParentId ? (tasks.find((t) => t.id === newParentId)?.depth ?? 0) + 1 : 0
    await db.tasks.update(draggedId, { parentId: newParentId, order: newOrder, depth: newDepth })

    // propagar el cambio de profundidad a todo el subárbol
    const delta = newDepth - dragged.depth
    if (delta !== 0) {
      for (const id of getSubtreeIds(tasks, draggedId)) {
        if (id === draggedId) continue
        const t = tasks.find((x) => x.id === id)
        if (t) await db.tasks.update(id, { depth: t.depth + delta })
      }
    }
    await get().refresh()
  },

  exportData: async () => {
    const data = {
      app: "taskflowdb",
      version: 1,
      exportedAt: new Date().toISOString(),
      projects: get().projects,
      tasks: get().tasks,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `taskflowdb-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  },

  importData: async (json) => {
    const data = JSON.parse(json)
    if (!Array.isArray(data.projects) || !Array.isArray(data.tasks)) {
      throw new Error("Formato inválido")
    }
    await db.projects.clear()
    await db.tasks.clear()
    await db.projects.bulkPut(data.projects)
    await db.tasks.bulkPut(data.tasks)
    set({ activeProjectId: data.projects[0]?.id ?? null })
    await get().refresh()
  },
}))
