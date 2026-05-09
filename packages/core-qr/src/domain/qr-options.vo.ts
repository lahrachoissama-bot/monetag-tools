export type QrContentType = 'text' | 'url' | 'vcard' | 'wifi' | 'email' | 'sms';
export type QrFormat = 'png' | 'svg';
export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export interface QrColorConfig {
  dark: string;
  light: string;
}

export interface QrLogoConfig {
  url: string;
  size: number;
}

export interface QrOptions {
  content: string;
  type: QrContentType;
  size: number;
  format: QrFormat;
  color: QrColorConfig;
  margin: number;
  errorCorrection: ErrorCorrectionLevel;
  logo?: QrLogoConfig;
}

export interface QrBatchOptions {
  items: QrOptions[];
  zipFileName?: string;
}
