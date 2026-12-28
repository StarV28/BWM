import { OrganizationRoleInvalid } from '../../../modules/organization/domain/error/org-role-invalid.error.js';
import { RoleMapper } from './role.mapper.js';

//-------------------------------------------------------------------------------------//

describe('RoleMapper', () => {
  describe('toDomain', () => {
    it('should return system role when scope is SYSTEM', () => {
      const prismaRoleSystem = {
        id: 1,
        name: 'ADMIN',
        scope: 'SYSTEM' as const,
        organizationId: null,
      };

      const res = RoleMapper.toDomain(prismaRoleSystem);

      expect(res).toEqual(prismaRoleSystem);
    });
    it('should throw when SYSTEM role has organizationId', () => {
      const prismaRole = {
        id: 1,
        name: 'ADMIN',
        scope: 'SYSTEM' as const,
        organizationId: 11,
      };

      expect(() => RoleMapper.toDomain(prismaRole)).toThrow(
        OrganizationRoleInvalid,
      );
    });
    it('should throw when SYSTEM role has invalid name', () => {
      const prismaRole = {
        id: 1,
        name: 'INVALID ROLE',
        scope: 'SYSTEM' as const,
        organizationId: null,
      };

      expect(() => RoleMapper.toDomain(prismaRole)).toThrow(
        OrganizationRoleInvalid,
      );
    });
    it("should return organization role when scope 'ORGANIZATION'", () => {
      const prismaRoleOrg = {
        id: 1,
        name: 'OrgTest',
        scope: 'ORGANIZATION' as const,
        organizationId: 1,
      };

      const res = RoleMapper.toDomain(prismaRoleOrg);

      expect(res).toEqual(prismaRoleOrg);
    });
    it('should throw when ORGANIZATION role has no organizationId', () => {
      const prismaRole = {
        id: 1,
        name: 'OrgTest',
        scope: 'ORGANIZATION' as const,
        organizationId: null,
      };

      expect(() => RoleMapper.toDomain(prismaRole)).toThrow(
        OrganizationRoleInvalid,
      );
    });
  });
  describe('toSystemRole', () => {
    it("should return system role when scope is 'SYSTEM'", () => {
      const prismaRoleSystem = {
        id: 1,
        name: 'ADMIN',
        scope: 'SYSTEM' as const,
        organizationId: null,
      };

      const res = RoleMapper.toSystemRole(prismaRoleSystem);

      expect(res).toEqual(prismaRoleSystem);
    });
    it("should throw when scope is 'ORGANIZATION'", () => {
      const prismaRoleOrg = {
        id: 1,
        name: 'OrgTest',
        scope: 'ORGANIZATION' as const,
        organizationId: 1,
      };

      expect(() => RoleMapper.toSystemRole(prismaRoleOrg)).toThrow(
        OrganizationRoleInvalid,
      );
    });
  });
});
