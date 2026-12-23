import Script from "next/script";
import type { Metadata, Viewport } from 'next';
import { Inter, Montserrat } from 'next/font/google';
import PwaRegister from '@/components/PwaRegister';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  title: 'BNC Basketball League',
  description: 'BNC Basketball League Official Website',
  applicationName: 'BNC',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'BNC',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/uploads/favicon-bnc.png', type: 'image/png', sizes: '32x32' },
      { url: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icons/icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: '/uploads/favicon-bnc.png',
    apple: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
  verification: {
    other: {
      'msvalidate.01': '032E5B1D63B55E4CF0AB143E8C7821AB',
    },
  },
};

export const viewport: Viewport = {
  themeColor: '#f7931e',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-HK" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${montserrat.variable} font-sans antialiased bg-white text-gray-800`}
      >
        <PwaRegister />
        {children}
              <link rel="stylesheet" href="/install.css" />
        <Script src="/install.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
