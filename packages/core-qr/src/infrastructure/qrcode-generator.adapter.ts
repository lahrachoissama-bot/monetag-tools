import * as qrcode from 'qrcode';
import { QrGeneratorPort, QrCode, QrOptions } from '../domain';

export class QrcodeLibAdapter implements QrGeneratorPort {
  async generate(options: QrOptions): Promise<QrCode> {
    const id = crypto.randomUUID();
    const content = this.buildContent(options);

    const buffer = await qrcode.toBuffer(content, {
      type: options.format === 'svg' ? 'svg' : 'png',
      width: options.size,
      margin: options.margin,
      color: {
        dark: options.color.dark,
        light: options.color.light,
      },
      errorCorrectionLevel: options.errorCorrection,
    });

    return new QrCode(
      id,
      content,
      options.format,
      buffer.toString('base64'),
      new Date()
    );
  }

  async generateBatch(options: QrOptions[]): Promise<QrCode[]> {
    return Promise.all(options.map((o) => this.generate(o)));
  }

  private buildContent(options: QrOptions): string {
    switch (options.type) {
      case 'url':
        return options.content.startsWith('http') ? options.content : `https://${options.content}`;

      case 'vcard': {
        const parts = options.content.split('\n');
        const lines: string[] = ['BEGIN:VCARD', 'VERSION:3.0'];
        for (const part of parts) {
          const [key, ...vals] = part.split(':');
          if (key && vals.length > 0) {
            const upper = key.toUpperCase();
            if (['FN', 'N', 'TEL', 'EMAIL', 'ADR', 'ORG', 'URL'].includes(upper)) {
              lines.push(`${upper}:${vals.join(':')}`);
            }
          }
        }
        lines.push('END:VCARD');
        return lines.join('\n');
      }

      case 'wifi': {
        const params = new URLSearchParams(options.content);
        const ssid = params.get('ssid') || '';
        const password = params.get('password') || '';
        const encryption = params.get('encryption') || 'WPA';
        return `WIFI:T:${encryption};S:${ssid};P:${password};;`;
      }

      case 'email':
        return `mailto:${options.content}`;

      case 'sms':
        return `smsto:${options.content}`;

      case 'text':
      default:
        return options.content;
    }
  }
}
