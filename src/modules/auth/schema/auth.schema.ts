import { z } from 'zod';

//-------------------------------------------------------------------------------------//

export const googleTokenResponseSchema = z.object({
  access_token: z.string(),
  expires_in: z.number(),
  scope: z.string(),
  token_type: z.string(),
  id_token: z.string(),
});

export const googleUserInfoSchema = z.object({
  sub: z.string(),
  name: z.string(),
  given_name: z.string(),
  family_name: z.string(),
  picture: z.string(),
  email: z.string(),
  email_verified: z.boolean(),
});

//-----type----------------------------------//

export type GoogleTokenResponse = z.infer<typeof googleTokenResponseSchema>;

export type GoogleUserInfo = z.infer<typeof googleUserInfoSchema>;
