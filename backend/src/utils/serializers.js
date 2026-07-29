// Shapes raw Prisma results into the JSON contract the frontend expects
// (e.g. project.members as an array of user objects, not join-table rows).

function toSafeUser(user) {
  if (!user) return null;
  const { password, ...safe } = user;
  return safe;
}

function serializeProject(project) {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    owner: toSafeUser(project.owner),
    members: (project.members || []).map((pm) => toSafeUser(pm.user)),
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}

function serializeTask(task) {
  return {
    id: task.id,
    project: task.projectId,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
    creator: toSafeUser(task.creator),
    assignee: task.assignee ? toSafeUser(task.assignee) : null,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

module.exports = { toSafeUser, serializeProject, serializeTask };
