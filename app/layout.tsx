import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { ScrollExperience } from '@/components/layout/scroll-experience';
import { LanguageProvider } from '@/components/layout/language-provider';

export const metadata: Metadata = {
  title: { default: 'KOMA — Your World. Your Legacy.', template: '%s | KOMA Network' },
  description: 'Enter KOMA: a premium Minecraft world built for exploration, progression, and community.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: { title: 'KOMA — Your World. Your Legacy.', description: 'A world without limits. A community without borders.', type: 'website' },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" dir="ltr" suppressHydrationWarning><body><LanguageProvider><ScrollExperience/><Navbar/><main>{children}</main><Footer/></LanguageProvider></body></html>;
}
