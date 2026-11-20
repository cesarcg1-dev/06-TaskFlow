migrate((app) => {
  const families = new Collection({
    type: "base",
    name: "families",
    // Sin login todavía: las cinco operaciones quedan abiertas al cliente.
    listRule: "",
    viewRule: "",
    createRule: "",
    updateRule: "",
    deleteRule: "",
    fields: [
      { name: "name", type: "text", required: true, max: 200 },
      { name: "color", type: "text", required: true, max: 20 },
      // Opcional: PocketBase considera 0 como "blank" en campos requeridos.
      { name: "position", type: "number", required: false },
      { name: "hidden", type: "bool", required: false },
      { name: "createdAt", type: "number", required: true },
    ],
    indexes: ["CREATE INDEX idx_families_name ON families (name)"],
  })
  app.save(families)

  const projects = app.findCollectionByNameOrId("projects")
  projects.fields.add(new TextField({ name: "familyId", required: false, max: 100 }))
  projects.fields.add(new BoolField({ name: "archived", required: false }))
  app.save(projects)
}, (app) => {
  const projects = app.findCollectionByNameOrId("projects")
  projects.fields.removeByName("familyId")
  projects.fields.removeByName("archived")
  app.save(projects)
  app.delete(app.findCollectionByNameOrId("families"))
})
