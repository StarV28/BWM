import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

//-------------------------------------------------------------------------------------//
export type AuthenticatedUser = {
  userId: number;
};

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user: AuthenticatedUser }>();

    return request.user;
  },
);
