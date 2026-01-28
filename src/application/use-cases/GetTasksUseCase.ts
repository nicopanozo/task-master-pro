import type { ITaskRepository, TaskFilter } from '../ports/ITaskRepository';
import type { Task } from '../../domain/entities/Task';

/**
 * Use case: list tasks with optional status filter.
 */
export class GetTasksUseCase {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(filter?: TaskFilter): Promise<Task[]> {
    return this.taskRepository.findAll(filter);
  }
}
