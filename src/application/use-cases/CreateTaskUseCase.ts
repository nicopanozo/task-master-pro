import type { ITaskRepository, CreateTaskInput } from '../ports/ITaskRepository';
import type { Task } from '../../domain/entities/Task';

/**
 * Use case: create a new task.
 * Business rules: title required; status defaults to PENDING.
 */
export class CreateTaskUseCase {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(input: CreateTaskInput): Promise<Task> {
    return this.taskRepository.create({
      title: input.title,
      description: input.description ?? null,
      status: input.status ?? 'PENDING',
    });
  }
}
