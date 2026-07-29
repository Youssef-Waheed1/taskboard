const request = require('supertest');
const createApp = require('../src/app');

const app = createApp();

async function registerAndLogin(overrides = {}) {
  const payload = {
    name: 'User',
    email: `user_${Date.now()}_${Math.random()}@example.com`,
    password: 'Password123!',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return { token: res.body.token, user: res.body.user };
}

describe('Projects API', () => {
  test('creates a project and returns it owned by the creator', async () => {
    const { token, user } = await registerAndLogin();

    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'My Project', description: 'A test project' });

    expect(res.status).toBe(201);
    expect(res.body.project.name).toBe('My Project');
    expect(res.body.project.owner.id).toBe(user.id);
  });

  test('a user cannot access a project they are not a member of', async () => {
    const owner = await registerAndLogin();
    const outsider = await registerAndLogin();

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Private Project' });

    const projectId = createRes.body.project.id;

    const res = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${outsider.token}`);

    expect(res.status).toBe(403);
  });

  test('project list only returns projects the user belongs to', async () => {
    const owner = await registerAndLogin();
    const outsider = await registerAndLogin();

    await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Owner Only Project' });

    const res = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${outsider.token}`);

    expect(res.status).toBe(200);
    expect(res.body.projects).toHaveLength(0);
  });
});

describe('Tasks API', () => {
  async function createProjectWithOwner() {
    const owner = await registerAndLogin();
    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Task Project' });
    return { owner, projectId: createRes.body.project.id };
  }

  test('creates a task inside a project with default status To Do', async () => {
    const { owner, projectId } = await createProjectWithOwner();

    const res = await request(app)
      .post(`/api/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Implement login page', priority: 'High' });

    expect(res.status).toBe(201);
    expect(res.body.task.status).toBe('To Do');
    expect(res.body.task.priority).toBe('High');
  });

  test('filters tasks by status', async () => {
    const { owner, projectId } = await createProjectWithOwner();

    await request(app)
      .post(`/api/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Task A', status: 'Done' });

    await request(app)
      .post(`/api/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Task B', status: 'To Do' });

    const res = await request(app)
      .get(`/api/projects/${projectId}/tasks?status=Done`)
      .set('Authorization', `Bearer ${owner.token}`);

    expect(res.status).toBe(200);
    expect(res.body.tasks).toHaveLength(1);
    expect(res.body.tasks[0].title).toBe('Task A');
  });

  test('a non-member cannot create tasks in a project', async () => {
    const { projectId } = await createProjectWithOwner();
    const outsider = await registerAndLogin();

    const res = await request(app)
      .post(`/api/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${outsider.token}`)
      .send({ title: 'Unauthorized Task' });

    expect(res.status).toBe(403);
  });

  test('rejects task creation with an invalid status value', async () => {
    const { owner, projectId } = await createProjectWithOwner();

    const res = await request(app)
      .post(`/api/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Bad Status Task', status: 'Not A Status' });

    expect(res.status).toBe(400);
  });
});
