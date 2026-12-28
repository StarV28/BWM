import { googleUserInfoMapper } from './google-user-info.mapper.js';

//-------------------------------------------------------------------------------------//

describe('GoogleUserInfoMapper', () => {
  it('should map info user', () => {
    const data = {
      sub: 'google-user-id',
      email: 'test@gmail.com',
      email_verified: true,
      name: 'Test User',
      given_name: 'Test',
      family_name: 'User',
      picture: 'https://example.com/photo.jpg',
    };

    const user = googleUserInfoMapper(data);

    expect(user).toEqual({
      provider: 'google',
      providerUserId: data.sub,
      email: data.email,
      name: data.name,
    });
  });
});
