import Dexie, { type Table } from "dexie"
import type { Project, Task } from "./types"

export class TaskFlowDB extends Dexie {
  projects!: Table<Project, string>
  tasks!: Table<Task, string>

  constructor() {
    super("taskflowdb")
    this.version(1).stores({
      projects: "id, name",
      tasks: "id, projectId, parentId, order, dueDate, [projectId+parentId]",
    })
  }
}

export const db = new TaskFlowDB()
