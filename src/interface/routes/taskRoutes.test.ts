import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { createApp } from '../../app';

describe('Task API', () => {
  let prisma: PrismaClient;
  let app: ReturnType<typeof createApp>;

  beforeAll(async () => {
    prisma = new PrismaClient({
      datasources: { db: { url: 'file:./prisma/test.db' } },
    });
    app = createApp(prisma);
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.task.deleteMany({});
  });

  describe('POST /api/tasks', () => {
    it('creates a task and returns 201 with the task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({ title: 'My first task', description: 'Optional description' })
        .expect(201);

      expect(res.body).toMatchObject({
        title: 'My first task',
        description: 'Optional description',
        status: 'PENDING',
      });
      expect(res.body.id).toBeDefined();
      expect(res.body.created_at).toBeDefined();
    });

    it('returns 400 when title is missing', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({ description: 'No title' })
        .expect(400);

      expect(res.body.error).toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
      });
      expect(res.body.error.details).toBeDefined();
    });
  });

  describe('GET /api/tasks', () => {
    it('returns all tasks and supports status filter', async () => {
      await prisma.task.createMany({
        data: [
          { title: 'A', status: 'PENDING' },
          { title: 'B', status: 'COMPLETED' },
          { title: 'C', status: 'PENDING' },
        ],
      });

      const all = await request(app).get('/api/tasks').expect(200);
      expect(all.body).toHaveLength(3);

      const pending = await request(app)
        .get('/api/tasks')
        .query({ status: 'PENDING' })
        .expect(200);
      expect(pending.body).toHaveLength(2);

      const completed = await request(app)
        .get('/api/tasks')
        .query({ status: 'COMPLETED' })
        .expect(200);
      expect(completed.body).toHaveLength(1);
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('returns 200 and task when found', async () => {
      const created = await prisma.task.create({
        data: { title: 'Get me', status: 'PENDING' },
      });

      const res = await request(app).get(`/api/tasks/${created.id}`).expect(200);
      expect(res.body).toMatchObject({
        id: created.id,
        title: 'Get me',
        status: 'PENDING',
      });
    });

    it('returns 404 when task does not exist', async () => {
      await request(app).get('/api/tasks/99999').expect(404);
    });

    it('returns 400 for invalid id', async () => {
      await request(app).get('/api/tasks/not-a-number').expect(400);
    });
  });

  describe('PATCH /api/tasks/:id', () => {
    it('updates task and returns 200', async () => {
      const created = await prisma.task.create({
        data: { title: 'Original', status: 'PENDING' },
      });

      const res = await request(app)
        .patch(`/api/tasks/${created.id}`)
        .send({ title: 'Updated', status: 'COMPLETED' })
        .expect(200);

      expect(res.body).toMatchObject({
        id: created.id,
        title: 'Updated',
        status: 'COMPLETED',
      });
    });

    it('returns 404 when task does not exist', async () => {
      await request(app)
        .patch('/api/tasks/99999')
        .send({ title: 'Any' })
        .expect(404);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('deletes task and returns 204', async () => {
      const created = await prisma.task.create({
        data: { title: 'To delete', status: 'PENDING' },
      });

      await request(app).delete(`/api/tasks/${created.id}`).expect(204);

      const found = await prisma.task.findUnique({ where: { id: created.id } });
      expect(found).toBeNull();
    });

    it('returns 404 when task does not exist', async () => {
      await request(app).delete('/api/tasks/99999').expect(404);
    });
  });
});
