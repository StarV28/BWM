import type {
  Membership,
  MembershipRole,
  SystemRole,
  SystemRoleName,
  Role,
} from '../../../shared/domain/unit-of-work/unit-of-wor.type.js';
import type { Organization } from '../../../modules/organization/domain/type/org.type.js';
import { IInvitationRepository } from '../../../modules/invitation/repository/invite.repo.interface.js';

//-------------------------------------------------------------------------------------//

export interface IOrganizationRepository {
  create(name: string): Promise<Organization>;
}

export interface IMembershipRepository {
  create(userId: number, organizationId: number): Promise<Membership>;
  findByUserAndOrganization(
    userId: number,
    organizationId: number,
  ): Promise<Membership | null>;
  findByEmailAndOrganization(
    email: string,
    organizationId: number,
  ): Promise<Membership | null>;
}

export interface IMembershipRoleRepository {
  create(membershipId: number, roleId: number): Promise<MembershipRole>;
  findRolesByMembershipId(membershipId: number): Promise<Role[]>;
}

export interface IRoleRepository {
  findSystemRoleByName(role: SystemRoleName): Promise<SystemRole>;
}

//--IOrganization unit of work context-------------------------------------//

export interface IOrganizationUnitOfWorkContext {
  organizationRepo: IOrganizationRepository;
  membershipRepo: IMembershipRepository;
  membershipRoleRepo: IMembershipRoleRepository;
  roleRepo: IRoleRepository;
}

//---IInvitation unit of work context ------------------------------------//

export interface IInvitationUnitOfWorkContext {
  membershipRepo: IMembershipRepository;
  membershipRoleRepo: IMembershipRoleRepository;
  inviteRepo: IInvitationRepository;
}

//----IUnit of work-----------------------------------//

export interface IUnitOfWork<TContext> {
  execute<TResult>(
    callback: (uow: TContext) => Promise<TResult>,
  ): Promise<TResult>;
}
