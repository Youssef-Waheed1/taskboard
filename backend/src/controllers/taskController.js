const prisma = require('../config/prisma');
const { ApiError } = require('../middleware/errorHandler');
const { loadAccessibleProject, isProjectMember } = require('../utils/projectAccess');
const { serializeTask } = require('../utils/serializers');

const TASK_INCLUDE = { creator: true, assignee: true };

// GET /api/projects/:projectId/tasks?status=&priority=&assignee=
async function listTasks(req, res, next) {
  try {
    const project = await loadAccessibleProject(req.params.projectId, req.user);

    const where = { projectId: project.id };
    const { status, priority, assignee } = req.query;
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignee) where.assigneeId = assignee;

    const tasks = await prisma.task.findMany({
      where,
      include: TASK_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });

    res.json({ tasks: tasks.map(serializeTask) });
  } catch (err) {
    next(err);
  }
}

// POST /api/projects/:projectId/tasks
async function createTask(req, res, next) {
  try {
    const project = await loadAccessibleProject(req.params.projectId, req.user);
    const { title, description, status, priority, dueDate, assignee } = req.body;

    if (assignee && !isProjectMember(project, assignee) && req.user.role !== 'admin') {
      throw new ApiError(400, 'Assignee must be a member of the project');
    }

    const task = await prisma.task.create({
      data: {
        projectId: project.id,
        title,
        description: description || '',
        status: status || undefined,
        priority: priority || undefined,
        dueDate: dueDate ? new Date(dueDate) : null,
        creatorId: req.user.id,
        assigneeId: assignee || null,
      },
      include: TASK_INCLUDE,
    });

    res.status(201).json({ task: serializeTask(task) });
  } catch (err) {
    next(err);
  }
}

async function findTaskInProject(taskId, projectId) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, projectId },
    include: TASK_INCLUDE,
  });
  if (!task) {
    throw new ApiError(404, 'Task not found in this project');
  }
  return task;
}

// GET /api/projects/:projectId/tasks/:taskId
async function getTask(req, res, next) {
  try {
    const project = await loadAccessibleProject(req.params.projectId, req.user);
    const task = await findTaskInProject(req.params.taskId, project.id);
    res.json({ task: serializeTask(task) });
  } catch (err) {
    next(err);
  }
}

// PUT /api/projects/:projectId/tasks/:taskId
async function updateTask(req, res, next) {
  try {
    const project = await loadAccessibleProject(req.params.projectId, req.user);
    await findTaskInProject(req.params.taskId, project.id); // 404 check

    const { title, description, status, priority, dueDate, assignee } = req.body;
    const data = {};

    if (assignee !== undefined) {
      if (assignee && !isProjectMember(project, assignee) && req.user.role !== 'admin') {
        throw new ApiError(400, 'Assignee must be a member of the project');
      }
      data.assigneeId = assignee || null;
    }

    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (status !== undefined) data.status = status;
    if (priority !== undefined) data.priority = priority;
    if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;

    const updated = await prisma.task.update({
      where: { id: req.params.taskId },
      data,
      include: TASK_INCLUDE,
    });

    res.json({ task: serializeTask(updated) });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/projects/:projectId/tasks/:taskId
async function deleteTask(req, res, next) {
  try {
    const project = await loadAccessibleProject(req.params.projectId, req.user);
    await findTaskInProject(req.params.taskId, project.id); // 404 check

    await prisma.task.delete({ where: { id: req.params.taskId } });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listTasks, createTask, getTask, updateTask, deleteTask };
