export type OAuthProvider = 'google' | 'apple';

export interface ExternalIdentity {
  provider: OAuthProvider;
  providerUserId: string;
  email: string;
  name: string;
}
