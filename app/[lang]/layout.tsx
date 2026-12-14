import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getConfig } from '@/lib/config';
import { isValidLang } from '@/lib/i18n';
import { generatePageMetadata, generateJsonLd } from '@/lib/seo';
import type { Lang } from '@/types';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ShellNav from '@/components/ShellNav';
import SessionProvider from '@/components/SessionProvider';

interface LangLayoutProps {
  children: React.ReactNode;
  params: { lang: string };
}

export async function generateMetadata({
  params,
}: {
  params: { lang: string };
}): Promise<Metadata> {
  const { lang: langParam } = params;
  if (!isValidLang(langParam)) return {};
  const lang = langParam as Lang;
  const config = getConfig();
  return generatePageMetadata(lang, config, config.seo.home, '');
}

export default async function LangLayout({
  children,
  params,
}: LangLayoutProps) {
  const { lang: langParam } = params;

  if (!isValidLang(langParam)) {
    notFound();
  }

  const lang = langParam as Lang;
  const config = getConfig();
  const jsonLd = generateJsonLd(config, lang);

  return (
    <>
      <link rel="icon" href={config.favicon} type="image/png" sizes="32x32" />
      <link rel="icon" href="/icons/icon-192.png" type="image/png" sizes="192x192" />
      <link rel="shortcut icon" href={config.favicon} type="image/png" />
      <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SessionProvider>
        <div className="flex min-h-screen flex-col pb-[calc(4rem+1px+env(safe-area-inset-bottom))] xl:pb-0">
          <Header lang={lang} config={config} />
          <ShellNav lang={lang} />
          <main className="flex-1">{children}</main>
          <Footer lang={lang} config={config} />
        </div>
      </SessionProvider>
    </>
  );
}
