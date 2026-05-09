import Link from 'next/link';
import { SeoHead } from '../components/SeoHead';

const tools = [
  {
    title: 'QR Code Generator',
    description: 'Create custom QR codes with colors, logos, vCard, WiFi, and batch mode. Download as PNG or SVG.',
    href: '/qr',
    icon: '📱',
  },
  {
    title: 'Image Text Extractor',
    description: 'Extract text from images using OCR technology. Edit and transform extracted text.',
    href: '/ocr',
    icon: '🔍',
  },
  {
    title: 'Media Converter',
    description: 'Convert images, videos, and documents between formats. Free and unlimited.',
    href: '/convert',
    icon: '🔄',
  },
  {
    title: 'URL Shortener',
    description: 'Shorten long URLs and track clicks. Generate QR codes for your shortened links.',
    href: '/shorten',
    icon: '🔗',
  },
  {
    title: 'Password Generator',
    description: 'Generate strong, secure passwords. Check password strength and hash values.',
    href: '/password',
    icon: '🔐',
  },
  {
    title: 'Text & Code Tools',
    description: 'Case converter, JSON formatter, diff checker, regex tester, and more.',
    href: '/text-tools',
    icon: '📝',
  },
  {
    title: 'Unit Converter',
    description: 'Convert between units: length, weight, temperature, data size, and currency.',
    href: '/unit-converter',
    icon: '📐',
  },
];

export default function HomePage() {
  return (
    <>
      <SeoHead
        title="Free Online Tools - QR Generator, OCR, Converter & More"
        description="Free online tools suite: QR code generator with logo, image text extractor, media converter, URL shortener, password generator, and more utility tools."
      />

      <div className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-4">
          Free Online Tools Suite
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Professional tools for everyday tasks. Generate QR codes, extract text from images, 
          convert media formats, and more. All free.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group relative bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md hover:border-primary-300 transition-all"
          >
            <div className="text-3xl mb-3">{tool.icon}</div>
            <h2 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
              {tool.title}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {tool.description}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
