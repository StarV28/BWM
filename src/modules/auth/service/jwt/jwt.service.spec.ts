import { jest } from '@jest/globals';

jest.mock('@nestjs/jwt', () => ({
  JwtService: jest.fn(),
}));

import { Test, TestingModule } from '@nestjs/testing';
import { JwtService as NestJwtService } from '@nestjs/jwt';
import { JwtService } from './jwt.service.js';

//-------------------------------------------------------------------------------------//

describe('JwtService', () => {
  let service: JwtService;
  let signMock: jest.Mock;

  beforeEach(async () => {
    signMock = jest.fn();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtService,
        {
          provide: NestJwtService,
          useValue: {
            sign: signMock,
          },
        },
      ],
    }).compile();

    service = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  //---------------------------------------//
  it('should create token with user id and 15 minutes expiration', () => {
    service.createToken(123);

    expect(signMock).toHaveBeenCalledWith({ sub: 123 }, { expiresIn: '15m' });
  });
});
