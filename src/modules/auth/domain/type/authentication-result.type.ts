import { User } from '../../../../shared/domain/user/user.type.js';

//-------------------------------------------------------------------------------------//

export interface AuthenticationResult {
  user: User;
  token: string;
}
