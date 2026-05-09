import type { Handler, HandlerEvent, HandlerContext } from '@netlify/functions';
import { GenerateQrUseCase } from '@monetag/core-qr';
import { QrcodeLibAdapter } from '@monetag/core-qr';
import { AppError, ValidationError } from '@monetag/core-shared';

const useCase = new GenerateQrUseCase(new QrcodeLibAdapter());

export const handler: Handler = async (event: HandlerEvent, _context: HandlerContext) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const body = parseBody(event.body);
    const qrCode = await useCase.execute(body);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        id: qrCode.id,
        format: qrCode.format,
        dataUri: qrCode.dataUri,
        mimeType: qrCode.mimeType,
        content: qrCode.content,
        createdAt: qrCode.createdAt.toISOString(),
      }),
    };
  } catch (error) {
    if (error instanceof ValidationError) {
      return {
        statusCode: error.statusCode,
        headers,
        body: JSON.stringify({ error: error.message, details: error.details }),
      };
    }

    if (error instanceof AppError) {
      return {
        statusCode: error.statusCode,
        headers,
        body: JSON.stringify({ error: error.message }),
      };
    }

    console.error('Unexpected error in QR generate:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};

function parseBody(body: string | null): unknown {
  if (!body) {
    throw new ValidationError('Request body is required');
  }
  try {
    return JSON.parse(body);
  } catch {
    throw new ValidationError('Invalid JSON in request body');
  }
}
