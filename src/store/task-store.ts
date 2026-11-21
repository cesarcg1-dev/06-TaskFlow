"use client"

import { create } from "zustand"
import { repo } from "@/lib/pocketbase"
import { todayIso } from "@/lib/dates"
import type { Family, Project, Task } from "@/lib/types"
import { getChildren, getSubtreeIds, subtreeHeight } from "@/lib/utils"

// profundidad 0-9 = 10 niveles de tareas
export const MAX_DEPTH = 9

// La misma paleta que usan los proyectos, también para las familias.
export const FAMILY_COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7"]

export type DropZone = "before" | "after" | "inside"

interface TaskState {
  loaded: boolean
  error: string | null
  families: Family[]
  projects: Project[]
  tasks: Task[]
  activeProjectId: string | null
  init: () => Promise<void>
  refresh: () => Promise<void>
  addFamily: (name: string) => Promise<void>
  renameFamily: (id: string, name: string) => Promise<void>
  setFamilyColor: (id: string, color: string) => Promise<void>
  deleteFamily: (id: string) => Promise<void>
  toggleFamilyHidden: (id: string) => Promise<void>
  reorderFamily: (draggedId: string, targetId: string) => Promise<void>
  addProject: (name: string, familyId?: string | null) => Promise<void>
  selectProject: (id: string) => void
  renameProject: (id: string, name: string) => Promise<void>
  updateProject: (id: string, patch: Partial<Project>) => Promise<void>
  moveProjectToFamily: (projectId: string, familyId: string | null) => Promise<void>
  toggleProjectArchived: (id: string) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  addTask: (parentId: string | null, title?: string) => Promise<string>
  updateTask: (id: string, patch: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  toggleCollapsed: (id: string) => Promise<void>
  moveTask: (draggedId: string, targetId: string, zone: DropZone) => Promise<void>
  exportData: () => Promise<void>
  exportFamily: (id: string) => Promise<void>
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
      completedAt: spec.extra?.status === "done" ? d(0) : null,
      order: spec.order,
      depth: spec.depth,
      collapsed: false,
      createdAt: now,
    })
    ids.set(spec.key, created.id)
  }
}

/** Un proyecto se ve si no está archivado y su familia (si tiene) no está oculta. */
export function isProjectVisible(project: Project, families: Family[]): boolean {
  if (project.archived) return false
  if (!project.familyId) return true
  const family = families.find((f) => f.id === project.familyId)
  return family ? !family.hidden : true
}

export function visibleProjects(projects: Project[], families: Family[]): Project[] {
  return projects.filter((p) => isProjectVisible(p, families))
}

function firstVisibleId(
  projects: Project[],
  families: Family[],
  current: string | null
): string | null {
  const visible = visibleProjects(projects, families)
  if (current && visible.some((p) => p.id === current)) return current
  return visible[0]?.id ?? null
}

function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export const useTaskStore = create<TaskState>()((set, get) => {
  // Si el proyecto activo deja de verse (familia oculta, archivado o borrado),
  // se pasa al primero visible.
  const syncActive = () => {
    const { projects, families, activeProjectId } = get()
    const next = firstVisibleId(projects, families, activeProjectId)
    if (next !== activeProjectId) set({ activeProjectId: next })
  }

  return {
    loaded: false,
    error: null,
    families: [],
    projects: [],
    tasks: [],
    activeProjectId: null,

    init: async () => {
      try {
        let families = await repo.listFamilies()
        let projects = await repo.listProjects()
        if (projects.length === 0) {
          const proj = await repo.createProject({
            name: "Personal",
            color: "#6366f1",
            familyId: null,
            archived: false,
            startDate: null,
            dueDate: null,
            completedAt: null,
            createdAt: Date.now(),
          })
          await seedTasks(proj.id)
          projects = [proj]
        }
        const tasks = await repo.listTasks()
        set({
          families,
          projects,
          tasks,
          activeProjectId: firstVisibleId(projects, families, null),
          loaded: true,
          error: null,
        })
      } catch {
        set({ loaded: true, error: "No se pudo conectar con PocketBase." })
      }
    },

    refresh: async () => {
      const [families, projects, tasks] = await Promise.all([
        repo.listFamilies(),
        repo.listProjects(),
        repo.listTasks(),
      ])
      set({ families, projects, tasks })
      syncActive()
    },

    addFamily: async (name) => {
      const families = get().families
      await repo.createFamily({
        name,
        color: FAMILY_COLORS[families.length % FAMILY_COLORS.length],
        position: families.length,
        hidden: false,
        createdAt: Date.now(),
      })
      await get().refresh()
    },

    renameFamily: async (id, name) => {
      await repo.updateFamily(id, { name })
      await get().refresh()
    },

    setFamilyColor: async (id, color) => {
      await repo.updateFamily(id, { color })
      await get().refresh()
    },

    deleteFamily: async (id) => {
      const projects = get().projects
      for (const p of projects) {
        if (p.familyId === id) await repo.updateProject(p.id, { familyId: null })
      }
      await repo.deleteFamily(id)
      await get().refresh()
    },

    toggleFamilyHidden: async (id) => {
      const family = get().families.find((f) => f.id === id)
      if (!family) return
      await repo.updateFamily(id, { hidden: !family.hidden })
      await get().refresh()
    },

    reorderFamily: async (draggedId, targetId) => {
      const families = [...get().families]
      const from = families.findIndex((f) => f.id === draggedId)
      const to = families.findIndex((f) => f.id === targetId)
      if (from < 0 || to < 0 || from === to) return
      const [moved] = families.splice(from, 1)
      families.splice(to, 0, moved)
      for (let i = 0; i < families.length; i++) {
        if (families[i].position !== i) await repo.updateFamily(families[i].id, { position: i })
      }
      await get().refresh()
    },

    addProject: async (name, familyId = null) => {
      const proj = await repo.createProject({
        name,
        color: FAMILY_COLORS[get().projects.length % FAMILY_COLORS.length],
        familyId,
        archived: false,
        startDate: null,
        dueDate: null,
        completedAt: null,
        createdAt: Date.now(),
      })
      set((s) => ({ projects: [...s.projects, proj], activeProjectId: proj.id }))
    },

    selectProject: (id) => set({ activeProjectId: id }),

    renameProject: async (id, name) => {
      await repo.updateProject(id, { name })
      await get().refresh()
    },

    updateProject: async (id, patch) => {
      await repo.updateProject(id, patch)
      await get().refresh()
    },

    moveProjectToFamily: async (projectId, familyId) => {
      await repo.updateProject(projectId, { familyId })
      await get().refresh()
    },

    toggleProjectArchived: async (id) => {
      const project = get().projects.find((p) => p.id === id)
      if (!project) return
      await repo.updateProject(id, { archived: !project.archived })
      await get().refresh()
    },

    deleteProject: async (id) => {
      const { projects, tasks } = get()
      if (!projects.some((p) => p.id === id)) return
      await repo.deleteTasks(tasks.filter((t) => t.projectId === id).map((t) => t.id))
      await repo.deleteProject(id)
      await get().refresh()
    },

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
        completedAt: null,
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
      const current = get().tasks.find((t) => t.id === id)
      const next: Partial<Task> = { ...patch }
      if (patch.status !== undefined && current) {
        if (patch.status === "done" && !current.completedAt) next.completedAt = todayIso()
        if (patch.status !== "done") next.completedAt = null
      }
      await repo.updateTask(id, next)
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
      const { families, projects, tasks } = get()
      downloadJson(
        {
          app: "taskflowdb",
          version: 3,
          exportedAt: new Date().toISOString(),
          families,
          projects,
          tasks,
        },
        `taskflowdb-backup-${new Date().toISOString().slice(0, 10)}.json`
      )
    },

    exportFamily: async (id) => {
      const { families, projects, tasks } = get()
      const family = families.find((f) => f.id === id)
      if (!family) return
      const projectIds = new Set(projects.filter((p) => p.familyId === id).map((p) => p.id))
      const slug = family.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "familia"
      downloadJson(
        {
          app: "taskflowdb",
          version: 3,
          exportedAt: new Date().toISOString(),
          families: [family],
          projects: projects.filter((p) => projectIds.has(p.id)),
          tasks: tasks.filter((t) => projectIds.has(t.projectId)),
        },
        `taskflowdb-familia-${slug}-${new Date().toISOString().slice(0, 10)}.json`
      )
    },

    importData: async (json) => {
      const data = JSON.parse(json)
      if (!Array.isArray(data.projects) || !Array.isArray(data.tasks)) {
        throw new Error("Formato inválido")
      }
      const familiesData = Array.isArray(data.families) ? data.families : []
      await repo.clearTasks()
      await repo.clearProjects()
      await repo.clearFamilies()

      // Los ids cambian en PocketBase: se reescriben las referencias del respaldo.
      const familyIds = new Map<string, string>()
      for (const f of familiesData) {
        const created = await repo.createFamily({
          name: f.name,
          color: f.color ?? FAMILY_COLORS[0],
          position: f.position ?? familyIds.size,
          hidden: f.hidden ?? false,
          createdAt: f.createdAt ?? Date.now(),
        })
        familyIds.set(f.id, created.id)
      }

      const projectIds = new Map<string, string>()
      for (const p of data.projects) {
        const created = await repo.createProject({
          name: p.name,
          color: p.color ?? FAMILY_COLORS[0],
          familyId: p.familyId ? familyIds.get(p.familyId) ?? null : null,
          archived: p.archived ?? false,
          startDate: p.startDate ?? null,
          dueDate: p.dueDate ?? null,
          completedAt: p.completedAt ?? null,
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
          completedAt: t.completedAt ?? null,
          order: t.order ?? 0,
          depth: t.depth ?? 0,
          collapsed: t.collapsed ?? false,
          createdAt: t.createdAt ?? Date.now(),
        })
        taskIds.set(t.id, created.id)
      }

      await get().refresh()
    },
  }
})
