import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import Providers from './providers';
import MockHydrator from '@/components/MockHydrator';
import './globals.css';

const geist = Geist({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI Chatbot',
  description: 'Chatbot'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${geist.className} bg-white dark:bg-gray-950 antialiased`}>
        <Providers>
          <MockHydrator />
          {children}
        </Providers>
      </body>
    </html>
  );
}
