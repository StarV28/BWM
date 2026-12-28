import { z } from 'zod';

//-------------------------------------------------------------------------------------//
export const listUserSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2),
  email: z.email(),
});

export const updateUserSchema = createUserSchema.partial();

export const userIdSchema = z.coerce.number();

//-----Types----------------------------------//

export type ListUserInput = z.infer<typeof listUserSchema>;

export type CreateUserInput = z.infer<typeof createUserSchema>;

export type UserIdOutput = z.infer<typeof userIdSchema>;

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
