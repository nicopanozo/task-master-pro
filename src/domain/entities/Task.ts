/**
 * Task entity — domain layer.
 * Pure business object; no framework or DB dependencies.
 */
export type TaskStatus = 'PENDING' | 'COMPLETED';

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  createdAt: Date;
}
