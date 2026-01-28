import { PrismaClient } from '@prisma/client';
import type { Task } from '../../domain/entities/Task';
import type {
  ITaskRepository,
  CreateTaskInput,
  UpdateTaskInput,
  TaskFilter,
} from '../../application/ports/ITaskRepository';

/**
 * Task repository implementation using Prisma (SQLite).
 * Maps Prisma models to domain Task entities.
 */
export class PrismaTaskRepository implements ITaskRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(input: CreateTaskInput): Promise<Task> {
    const row = await this.prisma.task.create({
      data: {
        title: input.title,
        description: input.description ?? null,
        status: input.status === 'COMPLETED' ? 'COMPLETED' : 'PENDING',
      },
    });
    return this.toDomain(row);
  }

  async findById(id: number): Promise<Task | null> {
    const row = await this.prisma.task.findUnique({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async findAll(filter?: TaskFilter): Promise<Task[]> {
    const rows = await this.prisma.task.findMany({
      where: filter?.status
        ? { status: filter.status === 'COMPLETED' ? 'COMPLETED' : 'PENDING' }
        : undefined,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  async update(id: number, input: UpdateTaskInput): Promise<Task | null> {
    const row = await this.prisma.task.update({
      where: { id },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.status !== undefined && {
          status: input.status === 'COMPLETED' ? 'COMPLETED' : 'PENDING',
        }),
      },
    }).catch(() => null);
    return row ? this.toDomain(row) : null;
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.prisma.task.deleteMany({ where: { id } });
    return result.count > 0;
  }

  private toDomain(row: {
    id: number;
    title: string;
    description: string | null;
    status: string;
    createdAt: Date;
  }): Task {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status === 'COMPLETED' ? 'COMPLETED' : 'PENDING',
      createdAt: row.createdAt,
    };
  }
}
