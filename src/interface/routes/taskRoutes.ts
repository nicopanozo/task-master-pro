import { Router } from 'express';
import { TaskController } from '../controllers/TaskController';
import { asyncHandler } from '../middleware/asyncHandler';

/**
 * Task API routes. Mounted under /api/tasks (or similar) by the app.
 */
export function createTaskRoutes(controller: TaskController): Router {
  const router = Router();

  router.post('/', asyncHandler(controller.create));
  router.get('/', asyncHandler(controller.list));
  router.get('/:id', asyncHandler(controller.getById));
  router.patch('/:id', asyncHandler(controller.update));
  router.delete('/:id', asyncHandler(controller.delete));

  return router;
}
