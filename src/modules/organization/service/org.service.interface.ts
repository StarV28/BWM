import { Organization } from '../domain/type/org.type.js';

//-------------------------------------------------------------------------------------//

export interface IOrgService {
  createOrg(userId: number, orgName: string): Promise<Organization>;
  getOrgForUser(userId: number, orgId: number): Promise<Organization>;
}
