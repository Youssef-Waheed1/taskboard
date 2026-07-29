const prisma = require('../config/prisma');
const { ApiError } = require('../middleware/errorHandler');
const { loadAccessibleProject, isProjectOwnerOrAdmin, PROJECT_INCLUDE } = require('../utils/projectAccess');
const { serializeProject } = require('../utils/serializers');

// GET /api/projects - only projects the user owns, is a member of, or all if admin
async function listProjects(req, res, next) {
  try {
    const where =
      req.user.role === 'admin'
        ? {}
        : {
            OR: [{ ownerId: req.user.id }, { members: { some: { userId: req.user.id } } }],
          };

    const projects = await prisma.project.findMany({
      where,
      include: PROJECT_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });

    res.json({ projects: projects.map(serializeProject) });
  } catch (err) {
    next(err);
  }
}

// POST /api/projects
async function createProject(req, res, next) {
  try {
    const { name, description } = req.body;

    const project = await prisma.project.create({
      data: {
        name,
        description: description || '',
        ownerId: req.user.id,
        // The creator is automatically the first member too
        members: { create: [{ userId: req.user.id }] },
      },
      include: PROJECT_INCLUDE,
    });

    res.status(201).json({ project: serializeProject(project) });
  } catch (err) {
    next(err);
  }
}

// GET /api/projects/:id
async function getProject(req, res, next) {
  try {
    const project = await loadAccessibleProject(req.params.id, req.user);
    res.json({ project: serializeProject(project) });
  } catch (err) {
    next(err);
  }
}

// PUT /api/projects/:id
async function updateProject(req, res, next) {
  try {
    const project = await loadAccessibleProject(req.params.id, req.user);

    if (!isProjectOwnerOrAdmin(project, req.user)) {
      throw new ApiError(403, 'Only the project owner or an admin can update this project');
    }

    const { name, description } = req.body;
    const updated = await prisma.project.update({
      where: { id: project.id },
      data: {
        ...(name !== undefined ? { name } : {}),
        ...(description !== undefined ? { description } : {}),
      },
      include: PROJECT_INCLUDE,
    });

    res.json({ project: serializeProject(updated) });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/projects/:id
async function deleteProject(req, res, next) {
  try {
    const project = await loadAccessibleProject(req.params.id, req.user);

    if (!isProjectOwnerOrAdmin(project, req.user)) {
      throw new ApiError(403, 'Only the project owner or an admin can delete this project');
    }

    // Tasks and project_members rows cascade-delete automatically (see schema.prisma onDelete: Cascade)
    await prisma.project.delete({ where: { id: project.id } });

    res.json({ message: 'Project deleted' });
  } catch (err) {
    next(err);
  }
}

// POST /api/projects/:id/members  { email }
async function addMember(req, res, next) {
  try {
    const project = await loadAccessibleProject(req.params.id, req.user);

    if (!isProjectOwnerOrAdmin(project, req.user)) {
      throw new ApiError(403, 'Only the project owner or an admin can manage members');
    }

    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      throw new ApiError(404, 'No user found with that email');
    }

    const alreadyMember = project.members.some((m) => m.userId === user.id);
    if (alreadyMember) {
      throw new ApiError(409, 'User is already a member of this project');
    }

    await prisma.projectMember.create({
      data: { projectId: project.id, userId: user.id },
    });

    const updated = await prisma.project.findUnique({
      where: { id: project.id },
      include: PROJECT_INCLUDE,
    });

    res.json({ project: serializeProject(updated) });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/projects/:id/members/:userId
async function removeMember(req, res, next) {
  try {
    const project = await loadAccessibleProject(req.params.id, req.user);

    if (!isProjectOwnerOrAdmin(project, req.user)) {
      throw new ApiError(403, 'Only the project owner or an admin can manage members');
    }

    const { userId } = req.params;
    if (project.ownerId === userId) {
      throw new ApiError(400, 'Cannot remove the project owner from members');
    }

    await prisma.projectMember.deleteMany({
      where: { projectId: project.id, userId },
    });

    const updated = await prisma.project.findUnique({
      where: { id: project.id },
      include: PROJECT_INCLUDE,
    });

    res.json({ project: serializeProject(updated) });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};
