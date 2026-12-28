export type Membership = {
  id: number;
  userId: number;
  organizationId: number;
};

export type MembershipRole = {
  id: number;
  membershipId: number;
  roleId: number;
};

export type RoleScope = 'SYSTEM' | 'ORGANIZATION';
export type SystemRoleName = 'ADMIN' | 'MANAGER' | 'OWNER' | 'EXECUTOR';

export type SystemRole = {
  id: number;
  name: SystemRoleName;
  scope: 'SYSTEM';
  organizationId: null;
};

export type OrgRole = {
  id: number;
  name: string;
  scope: 'ORGANIZATION';
  organizationId: number;
};

export type Role = SystemRole | OrgRole;

export type PrismaRoleData = {
  id: number;
  name: string;
  scope: 'SYSTEM' | 'ORGANIZATION';
  organizationId: number | null;
};
