import { QrCode } from '../qr-code.entity';
import { QrOptions } from '../qr-options.vo';

export interface QrGeneratorPort {
  generate(options: QrOptions): Promise<QrCode>;
  generateBatch(options: QrOptions[]): Promise<QrCode[]>;
}
