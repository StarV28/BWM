import { Organization } from '../domain/type/org.type.js';

//-------------------------------------------------------------------------------------//

export interface IPrismaOrgRepo {
  findOrgForUser(userId: number, orgId: number): Promise<Organization | null>;
}
