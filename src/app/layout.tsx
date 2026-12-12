import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'IncredibleInkz | Kyle Hackett Custom Tattoo Studio Barbados',
  description:
    'Custom black and grey realism, fine line, lettering, and cover-ups by Kyle Hackett in Barbados. Browse the dated Instagram gallery and book online.',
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
      </body>
    </html>
  );
}
