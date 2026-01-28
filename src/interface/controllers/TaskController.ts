import type { Request, Response } from 'express';
import { CreateTaskUseCase } from '../../application/use-cases/CreateTaskUseCase';
import { GetTasksUseCase } from '../../application/use-cases/GetTasksUseCase';
import { GetTaskByIdUseCase } from '../../application/use-cases/GetTaskByIdUseCase';
import { UpdateTaskUseCase } from '../../application/use-cases/UpdateTaskUseCase';
import { DeleteTaskUseCase } from '../../application/use-cases/DeleteTaskUseCase';
import { NotFoundError } from '../errors/AppError';
import {
  createTaskSchema,
  updateTaskSchema,
  filterStatusSchema,
  type CreateTaskBody,
  type UpdateTaskBody,
} from '../validation/taskSchemas';

/**
 * Task HTTP controller. Delegates to use cases; no business logic.
 * Validates input via Zod; maps use case results to HTTP responses.
 */
export class TaskController {
  constructor(
    private readonly createTask: CreateTaskUseCase,
    private readonly getTasks: GetTasksUseCase,
    private readonly getTaskById: GetTaskByIdUseCase,
    private readonly updateTask: UpdateTaskUseCase,
    private readonly deleteTask: DeleteTaskUseCase
  ) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: parsed.error.flatten().fieldErrors,
        },
      });
      return;
    }
    const body = parsed.data as CreateTaskBody;
    const task = await this.createTask.execute({
      title: body.title,
      description: body.description,
      status: body.status,
    });
    res.status(201).json(this.toJson(task));
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const statusParam = req.query.status;
    const status = filterStatusSchema.safeParse(statusParam).success
      ? (statusParam as 'PENDING' | 'COMPLETED')
      : undefined;
    const tasks = await this.getTasks.execute(status ? { status } : undefined);
    res.status(200).json(tasks.map((t) => this.toJson(t)));
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid task ID' },
      });
      return;
    }
    const task = await this.getTaskById.execute(id);
    if (!task) {
      throw new NotFoundError('Task not found');
    }
    res.status(200).json(this.toJson(task));
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid task ID' },
      });
      return;
    }
    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: parsed.error.flatten().fieldErrors,
        },
      });
      return;
    }
    const body = parsed.data as UpdateTaskBody;
    const task = await this.updateTask.execute(id, {
      title: body.title,
      description: body.description,
      status: body.status,
    });
    if (!task) {
      throw new NotFoundError('Task not found');
    }
    res.status(200).json(this.toJson(task));
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid task ID' },
      });
      return;
    }
    const deleted = await this.deleteTask.execute(id);
    if (!deleted) {
      throw new NotFoundError('Task not found');
    }
    res.status(204).send();
  };

  private toJson(task: {
    id: number;
    title: string;
    description: string | null;
    status: string;
    createdAt: Date;
  }): Record<string, unknown> {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      created_at: task.createdAt.toISOString(),
    };
  }
}
