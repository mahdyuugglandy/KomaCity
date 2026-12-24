'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronDown, Menu, X, Globe2, UserRound, ShoppingBag } from 'lucide-react';
import { useLanguage } from './language-provider';
import { ServerStatusPill } from '@/components/home/server-widget';

const links = [
  ['home', '/'], ['about', '/#about'], ['store', '/store'], ['ranks', '/store?category=RANK'], ['leaderboard', '/leaderboard'], ['news', '/news'], ['rules', '/rules'], ['support', '/support']
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
    <nav className="nav-shell" aria-label="Main navigation">
      <Link className="brand" href="/" aria-label="KOMA home">
        <span className="brand-mark"><svg viewBox="0 0 42 42" role="img" aria-label="K"><path d="M8 5h7v13L28 5h9L22 20l15 17H27L15 23v14H8z" fill="currentColor"/><path d="M8 5h7v13L28 5h9L22 20" fill="none" stroke="white" strokeOpacity=".45" strokeWidth="1"/></svg></span>
        <span className="brand-word">KOMA<span>MC</span></span>
      </Link>

      <div className="desktop-nav">
        {links.map(([key, href]) => <Link key={key} href={href} className={`nav-link ${pathname === href ? 'active' : ''}`}>{t(key)}</Link>)}
      </div>

      <div className="nav-actions">
        <ServerStatusPill />
        <Link href="/store" className="nav-icon-btn" aria-label="Store"><ShoppingBag size={17} /></Link>
        <button className="language-btn" onClick={() => setLang(lang === 'en' ? 'fa' : 'en')} aria-label="Change language"><Globe2 size={15} /><span>{lang === 'en' ? 'EN' : 'FA'}</span></button>
        <div className="account-wrap">
          <button className="account-button" onClick={() => setAccountOpen(!accountOpen)}><UserRound size={16} /><span>{t('login')}</span><ChevronDown size={13} /></button>
          {accountOpen && <div className="account-menu"><Link href="/login" onClick={() => setAccountOpen(false)}>Log in <ArrowUpRight size={14} /></Link><Link href="/register" onClick={() => setAccountOpen(false)}>Create account <ArrowUpRight size={14} /></Link><Link href="/account" onClick={() => setAccountOpen(false)}>My dashboard <ArrowUpRight size={14} /></Link></div>}
        </div>
        <Link href="/store" className="nav-cta">{t('join')} <ArrowUpRight size={15} /></Link>
        <button className="mobile-menu-btn" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X /> : <Menu />}</button>
      </div>
    </nav>
    {mobileOpen && <div className="mobile-nav">{links.map(([key, href]) => <Link key={key} href={href} onClick={() => setMobileOpen(false)}>{t(key)}</Link>)}<Link href="/login" onClick={() => setMobileOpen(false)}>Log in</Link><Link href="/register" className="mobile-nav-cta" onClick={() => setMobileOpen(false)}>Create account <ArrowUpRight size={16} /></Link></div>}
  </header>;
}
