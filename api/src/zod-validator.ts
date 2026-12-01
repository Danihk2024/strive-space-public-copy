import { zValidator } from '@hono/zod-validator';
import type { ZodTypeAny } from 'zod';
import { ApiError } from './errors';

export const validate = <T extends ZodTypeAny>(target: 'json' | 'query', schema: T) =>
  zValidator(target, schema, (result) => {
    if (!result.success) throw new ApiError(400, 'validation_failed', 'Invalid request data');
  });