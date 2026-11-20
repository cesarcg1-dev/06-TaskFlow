"use client"

import { create } from "zustand"
import { repo } from "@/lib/pocketbase"
import type { Project, Task } from "@/lib/types"
import { getChildren, getSubtreeIds, subtreeHeight } from "@/lib/utils"

// profundidad 0-9 = 10 niveles de tareas
export const MAX_DEPTH = 9

export type DropZone = "before" | "after" | "inside"

interface TaskState {
  loaded: boolean
  error: string | null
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

const DAY = 86400000

type SeedSpec = {
  key: string
  parentKey: string | null
  depth: number
  order: number
  title: string
  extra?: Partial<Task>
}

// Datos de ejemplo del primer arranque: una rama de 6 niveles, dentro del límite de 10.
// Las claves locales se cambian por los ids que asigna PocketBase.
async function seedTasks(projectId: string): Promise<void> {
  const now = Date.now()
  const d = (offset: number) => new Date(now + offset * DAY).toISOString().slice(0, 10)
  const specs: SeedSpec[] = [
    { key: "s1", parentKey: null, depth: 0, order: 0, title: "Planificar lanzamiento" },
    { key: "s1a", parentKey: "s1", depth: 1, order: 0, title: "Definir alcance y objetivos" },
    { key: "s1a1", parentKey: "s1a", depth: 2, order: 0, title: "Escribir documento de requisitos", extra: { dueDate: d(3) } },
    { key: "s1a2", parentKey: "s1a", depth: 2, order: 1, title: "Revisar con el equipo", extra: { dueDate: d(5) } },
    { key: "s1b", parentKey: "s1", depth: 1, order: 1, title: "Crear wireframes", extra: { startDate: d(2), dueDate: d(7), status: "in-progress" } },
    { key: "s2", parentKey: null, depth: 0, order: 1, title: "Preparar presentación", extra: { startDate: d(4), dueDate: d(9) } },
    { key: "s3", parentKey: null, depth: 0, order: 2, title: "Comprar dominio", extra: { dueDate: d(1), status: "done" } },
    { key: "s4", parentKey: null, depth: 0, order: 3, title: "Definir identidad visual" },
    { key: "s4a", parentKey: "s4", depth: 1, order: 0, title: "Elegir paleta de colores" },
    { key: "s4a1", parentKey: "s4a", depth: 2, order: 0, title: "Probar combinaciones en la app" },
    { key: "s4a1a", parentKey: "s4a1", depth: 3, order: 0, title: "Ajustar contraste en modo oscuro" },
    { key: "s4a1a1", parentKey: "s4a1a", depth: 4, order: 0, title: "Validar accesibilidad" },
    { key: "s4a1a1a", parentKey: "s4a1a1", depth: 5, order: 0, title: "Capturas de evidencia" },
  ]

  const ids = new Map<string, string>()
  for (const spec of specs) {
    const created = await repo.createTask({
      projectId,
      parentId: spec.parentKey ? ids.get(spec.parentKey) ?? null : null,
      title: spec.title,
      status: spec.extra?.status ?? "todo",
      startDate: spec.extra?.startDate ?? null,
      dueDate: spec.extra?.dueDate ?? null,
      order: spec.order,
      depth: spec.depth,
      collapsed: false,
      createdAt: now,
    })
    ids.set(spec.key, created.id)
  }
}

export const useTaskStore = create<TaskState>()((set, get) => ({
  loaded: false,
  error: null,
  projects: [],
  tasks: [],
  activeProjectId: null,

  init: async () => {
    try {
      let projects = await repo.listProjects()
      if (projects.length === 0) {
        const proj = await repo.createProject({
          name: "Personal",
          color: "#6366f1",
          createdAt: Date.now(),
        })
        await seedTasks(proj.id)
        projects = [proj]
      }
      const tasks = await repo.listTasks()
      set({
        projects,
        tasks,
        activeProjectId: projects[0]?.id ?? null,
        loaded: true,
        error: null,
      })
    } catch {
      set({ loaded: true, error: "No se pudo conectar con PocketBase." })
    }
  },

  refresh: async () => {
    const [tasks, projects] = await Promise.all([repo.listTasks(), repo.listProjects()])
    set({ tasks, projects })
  },

  addProject: async (name) => {
    const colors = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7"]
    const proj = await repo.createProject({
      name,
      color: colors[get().projects.length % colors.length],
      createdAt: Date.now(),
    })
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
    const created = await repo.createTask({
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
    })
    if (parent?.collapsed) await repo.updateTask(parentId!, { collapsed: false })
    await get().refresh()
    return created.id
  },

  updateTask: async (id, patch) => {
    await repo.updateTask(id, patch)
    await get().refresh()
  },

  deleteTask: async (id) => {
    const ids = getSubtreeIds(get().tasks, id)
    await repo.deleteTasks(ids)
    await get().refresh()
  },

  toggleCollapsed: async (id) => {
    const t = get().tasks.find((x) => x.id === id)
    if (!t) return
    await repo.updateTask(id, { collapsed: !t.collapsed })
    await get().refresh()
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
      for (let i = 0; i < siblings.length; i++) await repo.updateTask(siblings[i].id, { order: i })
      newOrder = insertAt
    }

    const newDepth = newParentId ? (tasks.find((t) => t.id === newParentId)?.depth ?? 0) + 1 : 0
    await repo.updateTask(draggedId, { parentId: newParentId, order: newOrder, depth: newDepth })

    // propagar el cambio de profundidad a todo el subárbol
    const delta = newDepth - dragged.depth
    if (delta !== 0) {
      for (const id of getSubtreeIds(tasks, draggedId)) {
        if (id === draggedId) continue
        const t = tasks.find((x) => x.id === id)
        if (t) await repo.updateTask(id, { depth: t.depth + delta })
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
    await repo.clearTasks()
    await repo.clearProjects()

    // Los ids cambian en PocketBase: se reescriben las referencias del respaldo.
    const projectIds = new Map<string, string>()
    for (const p of data.projects) {
      const created = await repo.createProject({
        name: p.name,
        color: p.color,
        createdAt: p.createdAt ?? Date.now(),
      })
      projectIds.set(p.id, created.id)
    }

    const taskIds = new Map<string, string>()
    const ordenadas = [...data.tasks].sort((a, b) => (a.depth ?? 0) - (b.depth ?? 0))
    for (const t of ordenadas) {
      const created = await repo.createTask({
        projectId: projectIds.get(t.projectId) ?? "",
        parentId: t.parentId ? taskIds.get(t.parentId) ?? null : null,
        title: t.title,
        status: t.status ?? "todo",
        startDate: t.startDate ?? null,
        dueDate: t.dueDate ?? null,
        order: t.order ?? 0,
        depth: t.depth ?? 0,
        collapsed: t.collapsed ?? false,
        createdAt: t.createdAt ?? Date.now(),
      })
      taskIds.set(t.id, created.id)
    }

    set({ activeProjectId: projectIds.get(data.projects[0]?.id) ?? null })
    await get().refresh()
  },
}))
