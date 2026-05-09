import { describe, it, expect, vi } from 'vitest';
import { GenerateQrUseCase } from '../generate-qr.usecase';
import { QrCode } from '../../domain/qr-code.entity';
import type { QrGeneratorPort } from '../../domain/ports/qr-generator.port';
import type { QrOptions } from '../../domain/qr-options.vo';

class MockQrGenerator implements QrGeneratorPort {
  async generate(options: QrOptions): Promise<QrCode> {
    return new QrCode(
      'test-id',
      options.content,
      options.format,
      'base64-mock-data',
      new Date()
    );
  }

  async generateBatch(options: QrOptions[]): Promise<QrCode[]> {
    return Promise.all(options.map((o) => this.generate(o)));
  }
}

describe('GenerateQrUseCase', () => {
  const useCase = new GenerateQrUseCase(new MockQrGenerator());

  describe('execute', () => {
    it('should generate a QR code for valid text input', async () => {
      const result = await useCase.execute({
        content: 'Hello World',
        type: 'text',
        size: 400,
        format: 'png',
        color: { dark: '#000000', light: '#ffffff' },
        margin: 4,
        errorCorrection: 'M',
      });

      expect(result).toBeInstanceOf(QrCode);
      expect(result.content).toBe('Hello World');
      expect(result.format).toBe('png');
      expect(result.id).toBe('test-id');
    });

    it('should throw validation error for empty content', async () => {
      await expect(
        useCase.execute({
          content: '',
          type: 'text' as const,
          size: 400,
          format: 'png' as const,
          color: { dark: '#000000', light: '#ffffff' },
          margin: 4,
          errorCorrection: 'M' as const,
        })
      ).rejects.toThrow('Validation failed');
    });

    it('should throw validation error for invalid color', async () => {
      await expect(
        useCase.execute({
          content: 'test',
          type: 'text' as const,
          size: 400,
          format: 'png' as const,
          color: { dark: 'not-a-color', light: '#ffffff' },
          margin: 4,
          errorCorrection: 'M' as const,
        })
      ).rejects.toThrow('Validation failed');
    });

    it('should throw validation error for size out of range', async () => {
      await expect(
        useCase.execute({
          content: 'test',
          type: 'text' as const,
          size: 2000,
          format: 'png' as const,
          color: { dark: '#000000', light: '#ffffff' },
          margin: 4,
          errorCorrection: 'M' as const,
        })
      ).rejects.toThrow('Validation failed');
    });

    it('should generate URL QR code', async () => {
      const result = await useCase.execute({
        content: 'https://example.com',
        type: 'url',
        size: 400,
        format: 'png',
        color: { dark: '#000000', light: '#ffffff' },
        margin: 4,
        errorCorrection: 'M',
      });

      expect(result.content).toBe('https://example.com');
    });

    it('should accept all valid error correction levels', async () => {
      const levels = ['L', 'M', 'Q', 'H'] as const;

      for (const ec of levels) {
        const result = await useCase.execute({
          content: 'test',
          type: 'text' as const,
          size: 400,
          format: 'png' as const,
          color: { dark: '#000000', light: '#ffffff' },
          margin: 4,
          errorCorrection: ec,
        });

        expect(result).toBeInstanceOf(QrCode);
      }
    });

    it('should accept all valid content types', async () => {
      const types = ['text', 'url', 'vcard', 'wifi', 'email', 'sms'] as const;

      for (const type of types) {
        const content = type === 'wifi'
          ? 'ssid=test&password=pass&encryption=WPA'
          : type === 'vcard'
          ? 'FN:Test\nTEL:123'
          : 'test-content';

        const result = await useCase.execute({
          content,
          type,
          size: 400,
          format: 'png' as const,
          color: { dark: '#000000', light: '#ffffff' },
          margin: 4,
          errorCorrection: 'M' as const,
        });

        expect(result).toBeInstanceOf(QrCode);
      }
    });
  });

  describe('executeBatch', () => {
    it('should generate multiple QR codes in batch', async () => {
      const results = await useCase.executeBatch([
        {
          content: 'First QR',
          type: 'text' as const,
          size: 400,
          format: 'png' as const,
          color: { dark: '#000000', light: '#ffffff' },
          margin: 4,
          errorCorrection: 'M' as const,
        },
        {
          content: 'Second QR',
          type: 'text' as const,
          size: 300,
          format: 'svg' as const,
          color: { dark: '#ff0000', light: '#ffffff' },
          margin: 2,
          errorCorrection: 'H' as const,
        },
      ]);

      expect(results).toHaveLength(2);
      expect(results[0]?.content).toBe('First QR');
      expect(results[1]?.content).toBe('Second QR');
      expect(results[0]?.format).toBe('png');
      expect(results[1]?.format).toBe('svg');
    });

    it('should reject batch with invalid items', async () => {
      await expect(
        useCase.executeBatch([
          {
            content: 'valid',
            type: 'text' as const,
            size: 400,
            format: 'png' as const,
            color: { dark: '#000000', light: '#ffffff' },
            margin: 4,
            errorCorrection: 'M' as const,
          },
          {
            content: '',
            type: 'text' as const,
            size: 400,
            format: 'png' as const,
            color: { dark: '#000000', light: '#ffffff' },
            margin: 4,
            errorCorrection: 'M' as const,
          },
        ])
      ).rejects.toThrow();
    });
  });
});
