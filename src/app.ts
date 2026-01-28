import express, { type Express } from 'express';
import { PrismaClient } from '@prisma/client';
import { PrismaTaskRepository } from './infrastructure/persistence/PrismaTaskRepository';
import {
  CreateTaskUseCase,
  GetTasksUseCase,
  GetTaskByIdUseCase,
  UpdateTaskUseCase,
  DeleteTaskUseCase,
} from './application';
import { TaskController } from './interface/controllers/TaskController';
import { createTaskRoutes } from './interface/routes/taskRoutes';
import { errorHandler } from './interface/middleware/errorHandler';

/**
 * Builds and returns the Express app with Clean Architecture wiring.
 * Domain ← Application ← Infrastructure ← Interface.
 */
export function createApp(prisma: PrismaClient): Express {
  const app = express();
  app.use(express.json());

  const taskRepository = new PrismaTaskRepository(prisma);
  const createTask = new CreateTaskUseCase(taskRepository);
  const getTasks = new GetTasksUseCase(taskRepository);
  const getTaskById = new GetTaskByIdUseCase(taskRepository);
  const updateTask = new UpdateTaskUseCase(taskRepository);
  const deleteTask = new DeleteTaskUseCase(taskRepository);

  const taskController = new TaskController(
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
  );

  app.use('/api/tasks', createTaskRoutes(taskController));

  app.get('/', (_req, res) => {
    res.status(200).json({
      name: 'TaskMaster Pro API',
      version: '1.0.0',
      docs: 'REST API only — no frontend. Use curl, Postman, or similar.',
      endpoints: {
        health: 'GET /health',
        tasks: 'GET /api/tasks',
        createTask: 'POST /api/tasks',
        getTask: 'GET /api/tasks/:id',
        updateTask: 'PATCH /api/tasks/:id',
        deleteTask: 'DELETE /api/tasks/:id',
      },
    });
  });

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use(errorHandler);
  return app;
}
