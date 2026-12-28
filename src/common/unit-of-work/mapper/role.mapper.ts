import { OrganizationRoleInvalid } from '../../../modules/organization/domain/error/org-role-invalid.error.js';
import type {
  PrismaRoleData,
  Role,
  SystemRole,
  SystemRoleName,
} from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';

//-------------------------------------------------------------------------------------//

export class RoleMapper {
  static toDomain(role: PrismaRoleData): Role {
    if (role.scope === 'SYSTEM') {
      if (role.organizationId !== null) {
        throw new OrganizationRoleInvalid(
          `SYSTEM role: organizationId must be null. roleId=${role.id}`,
        );
      }
      if (!this.isSystemRoleName(role.name)) {
        throw new OrganizationRoleInvalid(
          `SYSTEM role name: ${role.name}. roleId=${role.id}`,
        );
      }
      return {
        id: role.id,
        name: role.name,
        scope: 'SYSTEM',
        organizationId: null,
      };
    }

    if (role.organizationId === null) {
      throw new OrganizationRoleInvalid(
        `Invalid ORGANIZATION role: organizationId must not be null. roleId=${role.id}`,
      );
    }
    return {
      id: role.id,
      name: role.name,
      scope: 'ORGANIZATION',
      organizationId: role.organizationId,
    };
  }

  static toSystemRole(role: PrismaRoleData): SystemRole {
    const res = this.toDomain(role);
    if (res.scope === 'SYSTEM') return res;
    throw new OrganizationRoleInvalid(
      `Expected SYSTEM role. roleId=${role.id}`,
    );
  }

  static isSystemRoleName(name: string): name is SystemRoleName {
    switch (name) {
      case 'ADMIN':
      case 'MANAGER':
      case 'OWNER':
      case 'EMPLOYEE':
      case 'VIEWER':
      case 'ACCOUNTANT':
      case 'HR_MANAGER':
        return true;

      default:
        return false;
    }
  }
}
