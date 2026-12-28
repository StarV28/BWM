export type Invite = {
  id: number;
  organizationId: number;
  email: string;
  expiresAt: Date;
  createdAt: Date;
  createdByMembershipId: number;
  roleIds: number[];
};

export type InvitePrisma = {
  id: number;
  organizationId: number;
  email: string;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
  createdByMembershipId: number;
  invitationRoles: {
    roleId: number;
  }[];
};

export type InvitationForValidation = {
  org: string;
  email: string;
  expiresAt: Date;
};
export type ResValidInvite = {
  org: string;
  email: string;
};

export type ResCreateInvitation = {
  inviteUrl: string;
};
