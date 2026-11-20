export type TaskStatus = "todo" | "in-progress" | "done"

export interface Family {
  id: string
  name: string
  color: string
  position: number
  hidden: boolean
  createdAt: number
}

export interface Project {
  id: string
  name: string
  color: string
  familyId: string | null
  archived: boolean
  startDate: string | null
  dueDate: string | null
  completedAt: string | null
  createdAt: number
}

export interface Task {
  id: string
  projectId: string
  parentId: string | null   // <- la recursión vive aquí
  title: string
  status: TaskStatus
  startDate: string | null  // ISO yyyy-MM-dd
  dueDate: string | null    // ISO yyyy-MM-dd, fecha estimada
  completedAt: string | null // ISO yyyy-MM-dd, fecha real de término
  order: number             // orden entre hermanos
  depth: number             // 0-9 (10 niveles: 1..10)
  collapsed: boolean
  createdAt: number
}
