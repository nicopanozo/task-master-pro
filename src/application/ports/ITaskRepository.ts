import type { Task } from '../../domain/entities/Task';

/**
 * Port for task persistence — application layer.
 * Implemented by infrastructure (e.g. PrismaTaskRepository).
 */
export interface CreateTaskInput {
  title: string;
  description?: string | null;
  status?: Task['status'];
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  status?: Task['status'];
}

export interface TaskFilter {
  status?: Task['status'];
}

export interface ITaskRepository {
  create(input: CreateTaskInput): Promise<Task>;
  findById(id: number): Promise<Task | null>;
  findAll(filter?: TaskFilter): Promise<Task[]>;
  update(id: number, input: UpdateTaskInput): Promise<Task | null>;
  delete(id: number): Promise<boolean>;
}
