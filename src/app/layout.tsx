import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import '@fontsource-variable/playfair-display';
import { ClientShell } from '@/components/clients';
import './globals.css';
import './work-contact.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://lisanestro.netlify.app'),
  title: { default: 'Lisan Estro — Creative & Technology Studio', template: '%s — Lisan Estro' },
  description: 'Independent creative and technology studio. Identities, moving images, and digital experiences with a point of view.',
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Lisan Estro',
    title: 'Lisan Estro — Ideas with edge. Made to move.',
    description: 'Creative direction, motion, brand identity, and digital experiences with a point of view.',
    images: [{ url: '/brand/share-card-v2.png', width: 1200, height: 630, alt: 'Lisan Estro — Ideas with edge. Made to move.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lisan Estro — Ideas with edge. Made to move.',
    description: 'Creative direction, motion, brand identity, and digital experiences with a point of view.',
    images: ['/brand/share-card-v2.png'],
  },
  icons: { icon: '/brand/logo.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <ClientShell />
        {children}
      </body>
    </html>
  );
}
