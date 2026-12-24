'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

type Lang = 'en' | 'fa';
type LanguageContextValue = { lang: Lang; setLang: (lang: Lang) => void; t: (key: string) => string };
const dictionaries: Record<Lang, Record<string, string>> = {
  en: {
    home: 'Home', about: 'About', store: 'Store', ranks: 'Ranks', leaderboard: 'Leaderboard', news: 'News', rules: 'Rules', support: 'Support',
    login: 'Log in', join: 'Join the server', explore: 'Explore KOMA', heroEyebrow: 'THE NEXT CHAPTER STARTS HERE', heroLine1: 'YOUR WORLD.', heroLine2: 'YOUR LEGACY.',
    heroSubtitle: 'A world without limits. A community without borders. This is KOMA.',
    online: 'ONLINE', offline: 'OFFLINE', unconfigured: 'AWAITING CONFIG', players: 'PLAYERS ONLINE',
    discover: 'DISCOVER THE WORLD', featured: 'A DIFFERENT KIND OF', experience: 'EXPERIENCE.',
    featuredText: 'Built for the players who want more than another server. Find your people, forge your story, and make every session count.',
    viewStore: 'Explore the store', latestNews: 'LATEST TRANSMISSIONS', latestNewsTitle: 'THE KOMA SIGNAL.',
    community: 'THE COMMUNITY', communityTitle: 'YOUR NEXT STORY', communityTitle2: 'STARTS WITH ONE JOIN.',
    copy: 'Copy IP', copied: 'Copied', learnMore: 'Learn more', viewAll: 'View all',
  },
  fa: {
    home: 'خانه', about: 'درباره', store: 'فروشگاه', ranks: 'رنک‌ها', leaderboard: 'برترین‌ها', news: 'اخبار', rules: 'قوانین', support: 'پشتیبانی',
    login: 'ورود', join: 'ورود به سرور', explore: 'کشف KOMA', heroEyebrow: 'فصل بعدی از اینجا شروع می‌شود', heroLine1: 'دنیای تو.', heroLine2: 'میراث تو.',
    heroSubtitle: 'دنیایی بدون محدودیت. جامعه‌ای فراتر از مرزها. اینجا KOMA است.',
    online: 'آنلاین', offline: 'آفلاین', unconfigured: 'در انتظار تنظیمات', players: 'بازیکن آنلاین',
    discover: 'دنیای KOMA را کشف کن', featured: 'یک تجربه', experience: 'متفاوت.',
    featuredText: 'برای بازیکنانی ساخته شده که چیزی فراتر از یک سرور معمولی می‌خواهند. دوستانت را پیدا کن، داستانت را بساز و هر لحظه را به‌یادماندنی کن.',
    viewStore: 'مشاهده فروشگاه', latestNews: 'آخرین پیام‌ها', latestNewsTitle: 'سیگنال KOMA.',
    community: 'جامعه KOMA', communityTitle: 'داستان بعدی تو', communityTitle2: 'با یک ورود شروع می‌شود.',
    copy: 'کپی آی‌پی', copied: 'کپی شد', learnMore: 'بیشتر بدان', viewAll: 'مشاهده همه',
  }
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  const setLang = (next: Lang) => {
    setLangState(next);
    if (typeof document !== 'undefined') document.documentElement.dir = next === 'fa' ? 'rtl' : 'ltr';
    if (typeof document !== 'undefined') document.documentElement.lang = next;
  };
  const value = useMemo(() => ({ lang, setLang, t: (key: string) => dictionaries[lang][key] || key }), [lang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider');
  return value;
}
