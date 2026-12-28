import { z } from 'zod';

//-------------------------------------------------------------------------------------//

export const createOrgSchema = z.object({
  name: z.string().trim().min(2),
});

export const orgIdSchema = z.coerce.number();

//-----Types----------------------------------//

export type CreateOrgInput = z.infer<typeof createOrgSchema>;

export type OrgIdInput = z.infer<typeof orgIdSchema>;
