import { Prisma } from '@prisma/client';
import { PRISMA_ERROR_MAP } from './prisma-error-registry.js';

//-------------------------------------------------------------------------------------//

export class PrismaErrorMapper {
  static map(error: unknown): Error {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      const ErrorClass =
        PRISMA_ERROR_MAP[error.code as keyof typeof PRISMA_ERROR_MAP];

      if (ErrorClass) {
        if (error.code === 'P2002') {
          const target = Array.isArray(error.meta?.target)
            ? error.meta.target.filter((value) => typeof value === 'string')
            : undefined;
          return new ErrorClass(target?.join(', '));
        }
        return new ErrorClass();
      }
    }

    return error instanceof Error ? error : new Error(String(error));
  }
}
