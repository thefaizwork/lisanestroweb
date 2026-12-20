import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import '@fontsource-variable/playfair-display';
import { ClientShell } from '@/components/clients';
import './globals.css';
import './work-contact.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Lisan Estro — Creative & Technology Studio', template: '%s — Lisan Estro' },
  description: 'Independent creative and technology studio. Identities, moving images, and digital experiences with a point of view.',
  openGraph: { title: 'Lisan Estro', description: 'Independent minds. Uncommon outcomes.', images: ['/brand/logo.png'] },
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
