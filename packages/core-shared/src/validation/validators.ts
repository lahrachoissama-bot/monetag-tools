import { z } from 'zod';
import { ValidationError } from '../errors/app-error';

export function validateOrThrow<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    throw new ValidationError('Validation failed', { issues: details });
  }
  return result.data;
}

export const hexColorSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Invalid hex color');

export const urlSchema = z.string().url('Invalid URL');

export const emailSchema = z.string().email('Invalid email');
