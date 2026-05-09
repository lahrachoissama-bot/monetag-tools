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

    if (!Array.isArray(body)) {
      throw new ValidationError('Request body must be an array of QR options');
    }

    const results = await useCase.executeBatch(body);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(
        results.map((qr) => ({
          id: qr.id,
          format: qr.format,
          dataUri: qr.dataUri,
          mimeType: qr.mimeType,
          content: qr.content,
        }))
      ),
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

    console.error('Unexpected error in QR batch:', error);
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
