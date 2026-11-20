migrate((app) => {
  const projects = app.findCollectionByNameOrId("projects")
  projects.fields.add(new TextField({ name: "startDate", required: false, max: 10 }))
  projects.fields.add(new TextField({ name: "dueDate", required: false, max: 10 }))
  projects.fields.add(new TextField({ name: "completedAt", required: false, max: 10 }))
  app.save(projects)

  const tasks = app.findCollectionByNameOrId("tasks")
  tasks.fields.add(new TextField({ name: "completedAt", required: false, max: 10 }))
  app.save(tasks)
}, (app) => {
  const tasks = app.findCollectionByNameOrId("tasks")
  tasks.fields.removeByName("completedAt")
  app.save(tasks)

  const projects = app.findCollectionByNameOrId("projects")
  projects.fields.removeByName("startDate")
  projects.fields.removeByName("dueDate")
  projects.fields.removeByName("completedAt")
  app.save(projects)
})
