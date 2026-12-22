import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { ClientShell } from '@/components/clients';
import './globals.css';
import './work-contact.css';

const manrope = localFont({ src: '../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2', variable: '--font-manrope', weight: '200 800', display: 'swap' });
const playfair = localFont({ src: '../../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2', variable: '--font-playfair', weight: '400 900', display: 'swap' });
export const metadata: Metadata = {
  metadataBase: new URL('https://lisanestro.netlify.app'),
  title: { default: 'Lisan Estro — Creative Studio', template: '%s — Lisan Estro' },
  description: 'Independent creative studio working globally. Brand identities, graphics, and moving images with a point of view.',
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Lisan Estro',
    title: 'Lisan Estro — Ideas with edge. Made to move.',
    description: 'Creative direction, motion, brand identity, and video production for brands and creators globally.',
    images: [{ url: '/brand/share-card.jpg', width: 1200, height: 630, alt: 'Lisan Estro — Ideas with edge. Made to move.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lisan Estro — Ideas with edge. Made to move.',
    description: 'Creative direction, motion, brand identity, and video production for brands and creators globally.',
    images: ['/brand/share-card.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${playfair.variable}`}>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <ClientShell />
        {children}
      </body>
    </html>
  );
}
