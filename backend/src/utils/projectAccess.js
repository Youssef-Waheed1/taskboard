const prisma = require('../config/prisma');
const { ApiError } = require('../middleware/errorHandler');

const PROJECT_INCLUDE = {
  owner: true,
  members: { include: { user: true } },
};

/**
 * Loads a project by id (with owner + members populated) and ensures the
 * requesting user can access it (owner, member, or admin).
 * Throws ApiError(404) or ApiError(403) otherwise.
 */
async function loadAccessibleProject(projectId, user) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: PROJECT_INCLUDE,
  });

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const isAdmin = user.role === 'admin';
  const isMember = project.members.some((m) => m.userId === user.id);
  const isOwner = project.ownerId === user.id;

  if (!isAdmin && !isMember && !isOwner) {
    throw new ApiError(403, 'You do not have access to this project');
  }

  return project;
}

function isProjectOwnerOrAdmin(project, user) {
  return user.role === 'admin' || project.ownerId === user.id;
}

function isProjectMember(project, userId) {
  return project.ownerId === userId || project.members.some((m) => m.userId === userId);
}

module.exports = { loadAccessibleProject, isProjectOwnerOrAdmin, isProjectMember, PROJECT_INCLUDE };
