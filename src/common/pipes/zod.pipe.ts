import { PipeTransform, BadRequestException } from '@nestjs/common';
import { ZodType, z } from 'zod';

//-------------------------------------------------------------------------------------//
export class ZodPipe<T extends ZodType> implements PipeTransform {
  constructor(private schema: T) {}

  transform(value: unknown): z.infer<T> {
    const result = this.schema.safeParse(value);

    if (!result.success) {
      throw new BadRequestException({
        message: 'Validation error',
        errors: result.error.issues,
      });
    }
    return result.data;
  }
}
