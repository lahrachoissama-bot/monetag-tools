import { z } from 'zod';
import { validateOrThrow, ValidationError } from '@monetag/core-shared';
import { QrOptions, QrCode, QrGeneratorPort, QrContentType, ErrorCorrectionLevel, QrFormat } from '../domain';

const VALID_TYPES: QrContentType[] = ['text', 'url', 'vcard', 'wifi', 'email', 'sms'];
const VALID_FORMATS: QrFormat[] = ['png', 'svg'];
const VALID_EC: ErrorCorrectionLevel[] = ['L', 'M', 'Q', 'H'];

const qrOptionsSchema = z.object({
  content: z.string().min(1, 'Content is required').max(4096, 'Content too long'),
  type: z.enum(['text', 'url', 'vcard', 'wifi', 'email', 'sms']).default('text'),
  size: z.number().int().min(100).max(1000).default(400),
  format: z.enum(['png', 'svg']).default('png'),
  color: z.object({
    dark: z.string().regex(/^#[0-9a-fA-F]{3,6}$/, 'Invalid dark color').default('#000000'),
    light: z.string().regex(/^#[0-9a-fA-F]{3,6}$/, 'Invalid light color').default('#ffffff'),
  }).default({ dark: '#000000', light: '#ffffff' }),
  margin: z.number().int().min(0).max(10).default(4),
  errorCorrection: z.enum(['L', 'M', 'Q', 'H']).default('M'),
  logo: z.object({
    url: z.string().url('Invalid logo URL'),
    size: z.number().int().min(1).max(50),
  }).optional(),
});

export class GenerateQrUseCase {
  constructor(private readonly qrGenerator: QrGeneratorPort) {}

  async execute(rawOptions: unknown): Promise<QrCode> {
    const validated = validateOrThrow(qrOptionsSchema, rawOptions);
    return this.qrGenerator.generate(validated as QrOptions);
  }

  async executeBatch(rawOptions: unknown): Promise<QrCode[]> {
    const items = z.array(z.unknown()).parse(rawOptions);
    const validated = items.map((item) => validateOrThrow(qrOptionsSchema, item));
    return this.qrGenerator.generateBatch(validated as QrOptions[]);
  }
}
