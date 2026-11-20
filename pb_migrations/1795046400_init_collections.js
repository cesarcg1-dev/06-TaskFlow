migrate((app) => {
  const projects = new Collection({
    type: "base",
    name: "projects",
    // Sin login todavía: las cinco operaciones quedan abiertas al cliente.
    listRule: "",
    viewRule: "",
    createRule: "",
    updateRule: "",
    deleteRule: "",
    fields: [
      { name: "name", type: "text", required: true, max: 200 },
      { name: "color", type: "text", required: true, max: 20 },
      { name: "createdAt", type: "number", required: true },
    ],
    indexes: ["CREATE INDEX idx_projects_name ON projects (name)"],
  })
  app.save(projects)

  const tasks = new Collection({
    type: "base",
    name: "tasks",
    listRule: "",
    viewRule: "",
    createRule: "",
    updateRule: "",
    deleteRule: "",
    fields: [
      { name: "projectId", type: "text", required: true },
      // "" en PocketBase equivale a null en el tipo Task del cliente.
      { name: "parentId", type: "text", required: false, max: 100 },
      { name: "title", type: "text", required: true, max: 500 },
      { name: "status", type: "select", required: true, maxSelect: 1, values: ["todo", "in-progress", "done"] },
      { name: "startDate", type: "text", required: false, max: 10 },
      { name: "dueDate", type: "text", required: false, max: 10 },
      // PocketBase considera 0 como "blank" en campos requeridos; las raíces usan 0.
      { name: "order", type: "number", required: false },
      { name: "depth", type: "number", required: false },
      { name: "collapsed", type: "bool", required: false },
      { name: "createdAt", type: "number", required: true },
    ],
    indexes: [
      "CREATE INDEX idx_tasks_project_parent ON tasks (projectId, parentId)",
      "CREATE INDEX idx_tasks_project_order ON tasks (projectId, `order`)",
    ],
  })
  app.save(tasks)
}, (app) => {
  app.delete(app.findCollectionByNameOrId("tasks"))
  app.delete(app.findCollectionByNameOrId("projects"))
})
