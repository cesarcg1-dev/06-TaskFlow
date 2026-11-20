import PocketBase from "pocketbase"
import type { Family, Project, Task, TaskStatus } from "./types"

export const pb = new PocketBase(
  process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090"
)

// El SDK cancela peticiones POST repetidas a la misma ruta. Aquí se crean
// varias tareas seguidas, así que se desactiva esa cancelación automática.
pb.autoCancellation(false)

type PBRecord = { id: string } & Record<string, unknown>

function toFamily(record: PBRecord): Family {
  return {
    id: record.id,
    name: String(record.name ?? ""),
    color: String(record.color ?? ""),
    position: Number(record.position ?? 0),
    hidden: Boolean(record.hidden),
    createdAt: Number(record.createdAt ?? 0),
  }
}

function toProject(record: PBRecord): Project {
  return {
    id: record.id,
    name: String(record.name ?? ""),
    color: String(record.color ?? ""),
    // PocketBase guarda los textos vacíos como "", el cliente usa null.
    familyId: record.familyId ? String(record.familyId) : null,
    archived: Boolean(record.archived),
    startDate: record.startDate ? String(record.startDate) : null,
    dueDate: record.dueDate ? String(record.dueDate) : null,
    completedAt: record.completedAt ? String(record.completedAt) : null,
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
    completedAt: record.completedAt ? String(record.completedAt) : null,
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
  if (task.completedAt !== undefined) record.completedAt = task.completedAt ?? ""
  if (task.order !== undefined) record.order = task.order
  if (task.depth !== undefined) record.depth = task.depth
  if (task.collapsed !== undefined) record.collapsed = task.collapsed
  if (task.createdAt !== undefined) record.createdAt = task.createdAt
  return record
}

function toProjectRecord(project: Partial<Project>): Record<string, unknown> {
  const record: Record<string, unknown> = {}
  if (project.name !== undefined) record.name = project.name
  if (project.color !== undefined) record.color = project.color
  if (project.familyId !== undefined) record.familyId = project.familyId ?? ""
  if (project.archived !== undefined) record.archived = project.archived
  if (project.startDate !== undefined) record.startDate = project.startDate ?? ""
  if (project.dueDate !== undefined) record.dueDate = project.dueDate ?? ""
  if (project.completedAt !== undefined) record.completedAt = project.completedAt ?? ""
  if (project.createdAt !== undefined) record.createdAt = project.createdAt
  return record
}

export const repo = {
  async listFamilies(): Promise<Family[]> {
    const records = await pb.collection("families").getFullList({ sort: "position" })
    return records
      .map((r) => toFamily(r as PBRecord))
      .sort((a, b) => a.position - b.position || a.createdAt - b.createdAt)
  },

  async createFamily(family: Omit<Family, "id">): Promise<Family> {
    const record = await pb.collection("families").create(family)
    return toFamily(record as PBRecord)
  },

  async updateFamily(id: string, patch: Partial<Family>): Promise<Family> {
    const record = await pb.collection("families").update(id, patch)
    return toFamily(record as PBRecord)
  },

  async deleteFamily(id: string): Promise<void> {
    await pb.collection("families").delete(id)
  },

  async clearFamilies(): Promise<void> {
    const records = await pb.collection("families").getFullList()
    for (const record of records) await pb.collection("families").delete(record.id)
  },

  async listProjects(): Promise<Project[]> {
    const records = await pb.collection("projects").getFullList({ sort: "createdAt" })
    return records.map((r) => toProject(r as PBRecord))
  },

  async createProject(project: Omit<Project, "id">): Promise<Project> {
    const record = await pb.collection("projects").create(toProjectRecord(project))
    return toProject(record as PBRecord)
  },

  async updateProject(id: string, patch: Partial<Project>): Promise<Project> {
    const record = await pb.collection("projects").update(id, toProjectRecord(patch))
    return toProject(record as PBRecord)
  },

  async deleteProject(id: string): Promise<void> {
    await pb.collection("projects").delete(id)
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
