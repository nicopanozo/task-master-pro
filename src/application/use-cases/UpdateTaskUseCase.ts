import type { ITaskRepository, UpdateTaskInput } from '../ports/ITaskRepository';
import type { Task } from '../../domain/entities/Task';

/**
 * Use case: update an existing task by ID.
 * Returns null if task not found.
 */
export class UpdateTaskUseCase {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(id: number, input: UpdateTaskInput): Promise<Task | null> {
    return this.taskRepository.update(id, input);
  }
}
