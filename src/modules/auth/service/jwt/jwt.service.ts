import { Injectable } from '@nestjs/common';
import { JwtService as NestJwtService } from '@nestjs/jwt';

//-------------------------------------------------------------------------------------//

@Injectable()
export class JwtService {
  constructor(private readonly jwt: NestJwtService) {}

  createToken(id: number): string {
    return this.jwt.sign(
      {
        sub: id,
      },
      {
        expiresIn: '15m',
      },
    );
  }
}
