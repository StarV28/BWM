import { InvitePrisma } from '../domain/type/invite.type.js';
import { InviteMapper } from './invite.mapper.js';
//-------------------------------------------------------------------------------------//

describe('InviteMapper', () => {
  describe('toDomain', () => {
    it('should return invitation', () => {
      const mockInvitePrisma: InvitePrisma = {
        id: 1,
        organizationId: 2,
        email: 'org@test.com',
        tokenHash: '_token',
        expiresAt: new Date(),
        createdAt: new Date(),
        createdByMembershipId: 1,
        invitationRoles: [{ roleId: 1 }, { roleId: 2 }, { roleId: 3 }],
      };
      const invite = {
        id: 1,
        organizationId: 2,
        email: 'org@test.com',
        expiresAt: mockInvitePrisma.expiresAt,
        createdAt: mockInvitePrisma.createdAt,
        createdByMembershipId: 1,
        roleIds: [1, 2, 3],
      };

      const res = InviteMapper.toDomain(mockInvitePrisma);

      expect(res).toEqual(invite);
    });
    it('should return invitation with empty roleIds', () => {
      const mockInvitePrisma: InvitePrisma = {
        id: 1,
        organizationId: 2,
        email: 'org@test.com',
        tokenHash: '_token',
        expiresAt: new Date(),
        createdAt: new Date(),
        createdByMembershipId: 1,
        invitationRoles: [],
      };

      const res = InviteMapper.toDomain(mockInvitePrisma);

      expect(res.roleIds).toEqual([]);
    });
  });
});
