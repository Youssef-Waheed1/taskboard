const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'TaskBoard API',
      version: '1.0.0',
      description:
        'Full-stack task management API. Authenticate via the `/auth/login` endpoint, copy the returned token, then click **Authorize** and paste it as `Bearer <token>`.',
    },
    servers: [{ url: 'http://localhost:5000/api', description: 'Local dev server' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id:        { type: 'string', format: 'uuid' },
            name:      { type: 'string', example: 'Alice Admin' },
            email:     { type: 'string', format: 'email', example: 'admin@example.com' },
            role:      { type: 'string', enum: ['admin', 'member'] },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Project: {
          type: 'object',
          properties: {
            id:          { type: 'string', format: 'uuid' },
            name:        { type: 'string', example: 'Website Revamp' },
            description: { type: 'string', example: 'Redesign the marketing site' },
            ownerId:     { type: 'string', format: 'uuid' },
            createdAt:   { type: 'string', format: 'date-time' },
          },
        },
        Task: {
          type: 'object',
          properties: {
            id:          { type: 'string', format: 'uuid' },
            projectId:   { type: 'string', format: 'uuid' },
            title:       { type: 'string', example: 'Design homepage mockup' },
            description: { type: 'string' },
            status:      { type: 'string', enum: ['To Do', 'In Progress', 'Done'] },
            priority:    { type: 'string', enum: ['Low', 'Medium', 'High'] },
            dueDate:     { type: 'string', format: 'date-time', nullable: true },
            creatorId:   { type: 'string', format: 'uuid' },
            assigneeId:  { type: 'string', format: 'uuid', nullable: true },
            createdAt:   { type: 'string', format: 'date-time' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            details: { type: 'array', items: { type: 'object' } },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  // Scan all route files for JSDoc @swagger comments
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
