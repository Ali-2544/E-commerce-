import type { Metadata } from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Toaster } from '@/components/ui/Toaster';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { ChatWidget } from '@/components/chat/ChatWidget';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL ?? 'http://localhost:3000'),
  title: {
    default: 'Atelier — Considered Clothing',
    template: '%s · Atelier',
  },
  description:
    'Atelier is a modern clothing house — refined essentials and statement pieces in natural fabrics, made to be worn for years.',
  openGraph: {
    title: 'Atelier — Considered Clothing',
    description: 'Refined essentials and statement pieces, made to be worn for years.',
    type: 'website',
    siteName: 'Atelier',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Atelier — Considered Clothing',
    description: 'Refined essentials and statement pieces, made to be worn for years.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <ChatWidget />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
