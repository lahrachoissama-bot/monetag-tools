import { useState, useCallback } from 'react';
import { SeoHead } from '../../components/SeoHead';
import { AdUnit } from '../../components/AdUnit';

type QrType = 'text' | 'url' | 'vcard' | 'wifi' | 'email' | 'sms';
type QrFormat = 'png' | 'svg';
type EcLevel = 'L' | 'M' | 'Q' | 'H';

interface FormState {
  content: string;
  type: QrType;
  size: number;
  format: QrFormat;
  darkColor: string;
  lightColor: string;
  margin: number;
  errorCorrection: EcLevel;
}

interface QrResult {
  id: string;
  dataUri: string;
  format: string;
}

const typeLabels: Record<QrType, string> = {
  text: 'Plain Text',
  url: 'URL',
  vcard: 'vCard',
  wifi: 'WiFi Config',
  email: 'Email',
  sms: 'SMS',
};

const typePlaceholders: Record<QrType, string> = {
  text: 'Enter any text...',
  url: 'https://example.com',
  vcard: 'FN:John Doe\nTEL:+123456789\nEMAIL:john@example.com',
  wifi: 'ssid=MyNetwork&password=secret123&encryption=WPA',
  email: 'user@example.com',
  sms: '+123456789',
};

const initialState: FormState = {
  content: '',
  type: 'text',
  size: 400,
  format: 'png',
  darkColor: '#000000',
  lightColor: '#ffffff',
  margin: 4,
  errorCorrection: 'M',
};

export default function QrGeneratorPage() {
  const [form, setForm] = useState<FormState>(initialState);
  const [result, setResult] = useState<QrResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = useCallback(
    (key: keyof FormState, value: string | number) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const generate = useCallback(async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/qr/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: form.content,
          type: form.type,
          size: form.size,
          format: form.format,
          color: { dark: form.darkColor, light: form.lightColor },
          margin: form.margin,
          errorCorrection: form.errorCorrection,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate QR code');
      }

      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, [form]);

  const download = useCallback(() => {
    if (!result) return;
    const link = document.createElement('a');
    link.download = `qrcode-${result.id}.${result.format}`;
    link.href = result.dataUri;
    link.click();
  }, [result]);

  return (
    <>
      <SeoHead
        title="Free QR Code Generator - Custom QR with Logo, Colors & More"
        description="Generate custom QR codes online free. Support vCard, WiFi, URL, text, email, SMS. Custom colors, logos, and high-resolution download in PNG and SVG."
        canonical="https://monetag-tools.com/qr"
      />

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content Type</label>
            <select
              value={form.type}
              onChange={(e) => update('type', e.target.value)}
              className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              {(Object.keys(typeLabels) as QrType[]).map((t) => (
                <option key={t} value={t}>{typeLabels[t]}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <textarea
              value={form.content}
              onChange={(e) => update('content', e.target.value)}
              placeholder={typePlaceholders[form.type]}
              rows={4}
              className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Size (px)</label>
              <input
                type="number"
                value={form.size}
                onChange={(e) => update('size', parseInt(e.target.value) || 400)}
                min={100}
                max={1000}
                className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Format</label>
              <select
                value={form.format}
                onChange={(e) => update('format', e.target.value)}
                className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="png">PNG</option>
                <option value="svg">SVG</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Dark Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.darkColor}
                  onChange={(e) => update('darkColor', e.target.value)}
                  className="h-10 w-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={form.darkColor}
                  onChange={(e) => update('darkColor', e.target.value)}
                  className="flex-1 rounded-lg border-gray-300 border px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Light Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.lightColor}
                  onChange={(e) => update('lightColor', e.target.value)}
                  className="h-10 w-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={form.lightColor}
                  onChange={(e) => update('lightColor', e.target.value)}
                  className="flex-1 rounded-lg border-gray-300 border px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Margin ({form.margin})</label>
              <input
                type="range"
                value={form.margin}
                onChange={(e) => update('margin', parseInt(e.target.value))}
                min={0}
                max={10}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Error Correction</label>
              <select
                value={form.errorCorrection}
                onChange={(e) => update('errorCorrection', e.target.value)}
                className="w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </select>
            </div>
          </div>

          <button
            onClick={generate}
            disabled={loading || !form.content.trim()}
            className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Generating...' : 'Generate QR Code'}
          </button>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
        </div>

        <div className="flex flex-col items-center justify-start space-y-6">
          <AdUnit slot="qr-sidebar" format="rectangle" />

          {result && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center w-full max-w-sm">
              <h3 className="text-sm font-medium text-gray-500 mb-3">Your QR Code</h3>
              <img
                src={result.dataUri}
                alt="Generated QR Code"
                className="mx-auto max-w-full"
              />
              <button
                onClick={download}
                className="mt-4 w-full bg-gray-800 text-white py-2 px-4 rounded-lg font-medium hover:bg-gray-900 transition-colors"
              >
                Download as {result.format.toUpperCase()}
              </button>
            </div>
          )}

          {!result && !loading && (
            <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 p-12 text-center w-full max-w-sm">
              <p className="text-gray-400">
                Fill in the form and click Generate to see your QR code here
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
