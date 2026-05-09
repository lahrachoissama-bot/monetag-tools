import { QrFormat } from './qr-options.vo';

export class QrCode {
  constructor(
    public readonly id: string,
    public readonly content: string,
    public readonly format: QrFormat,
    public readonly data: string,
    public readonly createdAt: Date
  ) {}

  public get mimeType(): string {
    return this.format === 'svg' ? 'image/svg+xml' : 'image/png';
  }

  public get dataUri(): string {
    return `data:${this.mimeType};base64,${this.data}`;
  }
}
