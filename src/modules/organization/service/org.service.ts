import { Injectable, Inject } from '@nestjs/common';
import { IOrgService } from './org.service.interface.js';
import { Organization } from '../domain/type/org.type.js';
import { ORGANIZATION_REPOSITORY } from '../org.constants.js';
import { UNIT_OF_WORK } from '../../../common/unit-of-work/unit-of-work.constans.js';
import type {
  IOrganizationUnitOfWorkContext,
  IUnitOfWork,
} from '../../../common/unit-of-work/prisma/unit-of-work.interface.js';
import type { IPrismaOrgRepo } from '../repository/prisma-org.repo.interface.js';
import { OrganizationNotFoundError } from '../domain/error/organization-not-found.error.js';

//-------------------------------------------------------------------------------------//

@Injectable()
export class OrgService implements IOrgService {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly uow: IUnitOfWork<IOrganizationUnitOfWorkContext>,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly orgRepo: IPrismaOrgRepo,
  ) {}
  //---------------------------------------//
  createOrg(userId: number, name: string): Promise<Organization> {
    return this.uow.execute(async (context) => {
      const org = await context.organizationRepo.create(name);

      const membership = await context.membershipRepo.create(userId, org.id);

      const adminRole = await context.roleRepo.findSystemRoleByName('ADMIN');

      await context.membershipRoleRepo.create(membership.id, adminRole.id);

      return org;
    });
  }
  //---------------------------------------//
  async getOrgForUser(userId: number, orgId: number): Promise<Organization> {
    const organization = await this.orgRepo.findOrgForUser(userId, orgId);

    if (!organization) {
      throw new OrganizationNotFoundError();
    }
    return organization;
  }
}
