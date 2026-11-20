import PocketBase from "pocketbase"
import type { Project, Task, TaskStatus } from "./types"

export const pb = new PocketBase(
  process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090"
)

// El SDK cancela peticiones POST repetidas a la misma ruta. Aquí se crean
// varias tareas seguidas, así que se desactiva esa cancelación automática.
pb.autoCancellation(false)

type PBRecord = { id: string } & Record<string, unknown>

function toProject(record: PBRecord): Project {
  return {
    id: record.id,
    name: String(record.name ?? ""),
    color: String(record.color ?? ""),
    createdAt: Number(record.createdAt ?? 0),
  }
}

function toTask(record: PBRecord): Task {
  return {
    id: record.id,
    projectId: String(record.projectId ?? ""),
    // PocketBase guarda los textos vacíos como "", el cliente usa null.
    parentId: record.parentId ? String(record.parentId) : null,
    title: String(record.title ?? ""),
    status: String(record.status ?? "todo") as TaskStatus,
    startDate: record.startDate ? String(record.startDate) : null,
    dueDate: record.dueDate ? String(record.dueDate) : null,
    order: Number(record.order ?? 0),
    depth: Number(record.depth ?? 0),
    collapsed: Boolean(record.collapsed),
    createdAt: Number(record.createdAt ?? 0),
  }
}

function toTaskRecord(task: Partial<Task>): Record<string, unknown> {
  const record: Record<string, unknown> = {}
  if (task.projectId !== undefined) record.projectId = task.projectId
  if (task.parentId !== undefined) record.parentId = task.parentId ?? ""
  if (task.title !== undefined) record.title = task.title
  if (task.status !== undefined) record.status = task.status
  if (task.startDate !== undefined) record.startDate = task.startDate ?? ""
  if (task.dueDate !== undefined) record.dueDate = task.dueDate ?? ""
  if (task.order !== undefined) record.order = task.order
  if (task.depth !== undefined) record.depth = task.depth
  if (task.collapsed !== undefined) record.collapsed = task.collapsed
  if (task.createdAt !== undefined) record.createdAt = task.createdAt
  return record
}

export const repo = {
  async listProjects(): Promise<Project[]> {
    const records = await pb.collection("projects").getFullList({ sort: "createdAt" })
    return records.map((r) => toProject(r as PBRecord))
  },

  async createProject(project: Omit<Project, "id">): Promise<Project> {
    const record = await pb.collection("projects").create(project)
    return toProject(record as PBRecord)
  },

  async listTasks(): Promise<Task[]> {
    const records = await pb.collection("tasks").getFullList({ sort: "createdAt" })
    return records.map((r) => toTask(r as PBRecord))
  },

  async createTask(task: Omit<Task, "id">): Promise<Task> {
    const record = await pb.collection("tasks").create(toTaskRecord(task))
    return toTask(record as PBRecord)
  },

  async updateTask(id: string, patch: Partial<Task>): Promise<Task> {
    const record = await pb.collection("tasks").update(id, toTaskRecord(patch))
    return toTask(record as PBRecord)
  },

  async deleteTasks(ids: string[]): Promise<void> {
    for (const id of ids) await pb.collection("tasks").delete(id)
  },

  async clearTasks(): Promise<void> {
    const records = await pb.collection("tasks").getFullList()
    for (const record of records) await pb.collection("tasks").delete(record.id)
  },

  async clearProjects(): Promise<void> {
    const records = await pb.collection("projects").getFullList()
    for (const record of records) await pb.collection("projects").delete(record.id)
  },
}
