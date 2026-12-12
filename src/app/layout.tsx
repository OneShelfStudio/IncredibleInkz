import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'IncredibleInkz | Custom Tattoo & Piercing Studio Barbados',
  description:
    'Custom black and grey realism, fine line, lettering, and cover-ups by IncredibleInkz in Barbados. Browse our dated Instagram gallery and book online.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-neutral-950 text-white antialiased selection:bg-amber-400 selection:text-neutral-950">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
