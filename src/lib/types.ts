export type TaskStatus = "todo" | "in-progress" | "done"

export interface Project {
  id: string
  name: string
  color: string
  createdAt: number
}

export interface Task {
  id: string
  projectId: string
  parentId: string | null   // <- la recursión vive aquí
  title: string
  status: TaskStatus
  startDate: string | null  // ISO yyyy-MM-dd
  dueDate: string | null    // ISO yyyy-MM-dd
  order: number             // orden entre hermanos
  depth: number             // 0-9 (10 niveles: 1..10)
  collapsed: boolean
  createdAt: number
}
