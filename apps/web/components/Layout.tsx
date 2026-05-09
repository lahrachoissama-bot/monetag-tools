import { ReactNode } from 'react';
import Link from 'next/link';
import { AdUnit } from './AdUnit';

interface LayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/qr', label: 'QR Generator' },
  { href: '/ocr', label: 'Text Extractor' },
  { href: '/convert', label: 'Converter' },
  { href: '/shorten', label: 'URL Shortener' },
  { href: '/password', label: 'Password' },
  { href: '/text-tools', label: 'Text Tools' },
  { href: '/unit-converter', label: 'Converter' },
];

export function Layout({ children, title, description }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-xl font-bold text-primary-600">
              Monetag<span className="text-gray-800">Tools</span>
            </Link>
            <nav className="hidden md:flex space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:text-primary-600 hover:bg-gray-50 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <AdUnit slot="header-ad" format="leaderboard" />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8">
        {title && (
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
        )}
        {description && (
          <p className="text-gray-600 mb-8">{description}</p>
        )}
        {children}
      </main>

      <AdUnit slot="footer-ad" format="banner" />

      <footer className="bg-gray-800 text-gray-300">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Tools</h3>
              <ul className="mt-2 space-y-1">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-gray-700 text-center text-sm">
            &copy; {new Date().getFullYear()} MonetagTools. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
