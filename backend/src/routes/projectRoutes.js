const express = require('express');
const { body } = require('express-validator');
const {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} = require('../controllers/projectController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const taskRoutes = require('./taskRoutes');

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Projects
 *   description: Project management (create, read, update, delete, members)
 */

/**
 * @swagger
 * /projects:
 *   get:
 *     summary: List all projects accessible to the authenticated user
 *     tags: [Projects]
 *     responses:
 *       200:
 *         description: Array of projects
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 projects:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Project'
 *       401:
 *         description: Not authenticated
 */
router.get('/', listProjects);

/**
 * @swagger
 * /projects:
 *   post:
 *     summary: Create a new project
 *     tags: [Projects]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Website Revamp
 *               description:
 *                 type: string
 *                 example: Redesign the marketing site
 *     responses:
 *       201:
 *         description: Project created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 project:
 *                   $ref: '#/components/schemas/Project'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Not authenticated
 */
router.post(
  '/',
  [body('name').trim().notEmpty().withMessage('Project name is required')],
  validate,
  createProject
);

/**
 * @swagger
 * /projects/{id}:
 *   get:
 *     summary: Get a single project by ID
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Project details with members and tasks summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 project:
 *                   $ref: '#/components/schemas/Project'
 *       403:
 *         description: Access denied
 *       404:
 *         description: Project not found
 */
router.get('/:id', getProject);

/**
 * @swagger
 * /projects/{id}:
 *   put:
 *     summary: Update a project (owner or admin only)
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated project
 *       403:
 *         description: Access denied
 *       404:
 *         description: Project not found
 */
router.put(
  '/:id',
  [body('name').optional().trim().notEmpty().withMessage('Name cannot be empty')],
  validate,
  updateProject
);

/**
 * @swagger
 * /projects/{id}:
 *   delete:
 *     summary: Delete a project and all its tasks (owner or admin only)
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Project deleted
 *       403:
 *         description: Access denied
 *       404:
 *         description: Project not found
 */
router.delete('/:id', deleteProject);

/**
 * @swagger
 * /projects/{id}/members:
 *   post:
 *     summary: Add a member to the project by email (owner or admin only)
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: member@example.com
 *     responses:
 *       200:
 *         description: Member added
 *       400:
 *         description: User already a member or validation error
 *       404:
 *         description: User or project not found
 */
router.post(
  '/:id/members',
  [body('email').isEmail().withMessage('Valid email is required')],
  validate,
  addMember
);

/**
 * @swagger
 * /projects/{id}/members/{userId}:
 *   delete:
 *     summary: Remove a member from the project (owner or admin only)
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Member removed
 *       400:
 *         description: Cannot remove the project owner
 *       403:
 *         description: Access denied
 *       404:
 *         description: Project not found
 */
router.delete('/:id/members/:userId', removeMember);

// Nested task routes: /api/projects/:projectId/tasks
router.use('/:projectId/tasks', taskRoutes);

module.exports = router;
