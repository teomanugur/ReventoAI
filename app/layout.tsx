import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ReventoAI',
  description: 'AI destekli çok kanallı lead yönetimi ve randevu otomasyonu',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
