import type { Metadata } from 'next';

import '@/app/globals.css';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'study-ecsite',
  description: 'Next.js storefront foundation for study-ecsite',
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ja">
      <body>
        <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
          <Header />
          <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-12">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
