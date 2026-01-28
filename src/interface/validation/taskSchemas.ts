import { z } from 'zod';

/** Valid task status values for query/body. */
export const taskStatusSchema = z.enum(['PENDING', 'COMPLETED']);

/** Create task request body. */
export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(500),
  description: z.string().max(2000).optional().nullable(),
  status: taskStatusSchema.optional(),
});

/** Update task request body (all fields optional). */
export const updateTaskSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().max(2000).optional().nullable(),
  status: taskStatusSchema.optional(),
});

/** Query param for filtering by status. */
export const filterStatusSchema = taskStatusSchema.optional();

export type CreateTaskBody = z.infer<typeof createTaskSchema>;
export type UpdateTaskBody = z.infer<typeof updateTaskSchema>;
