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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Syne:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ margin: 0, background: '#0a0a0f', color: '#e8e8f0' }}>
        {children}
      </body>
    </html>
  );
}
