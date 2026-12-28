import { z } from 'zod';

//-------------------------------------------------------------------------------------//
export const createInvitationSchema = z.object({
  organizationId: z.coerce.number().int().positive(),
  email: z.email().trim(),
  roleIds: z
    .array(
      z
        .number()
        .int('The number must be an integer')
        .positive('The number must be greater than 0'),
    )
    .min(1),
});

export const validateInvitationSchema = z.object({
  token: z.string().trim().min(1),
});

//------Type---------------------------------//

export type CreateInviteInput = z.infer<typeof createInvitationSchema>;

export type ValidateInvitationInput = z.infer<typeof validateInvitationSchema>;
