import type { ITaskRepository } from '../ports/ITaskRepository';

/**
 * Use case: delete a task by ID.
 * Returns true if deleted, false if not found.
 */
export class DeleteTaskUseCase {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(id: number): Promise<boolean> {
    return this.taskRepository.delete(id);
  }
}
