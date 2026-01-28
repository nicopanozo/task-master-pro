import type { ITaskRepository } from '../ports/ITaskRepository';
import type { Task } from '../../domain/entities/Task';

/**
 * Use case: get a single task by ID.
 * Returns null if not found (caller decides HTTP 404).
 */
export class GetTaskByIdUseCase {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(id: number): Promise<Task | null> {
    return this.taskRepository.findById(id);
  }
}
