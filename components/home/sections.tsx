'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Castle, Compass, Crown, Gem, Shield, Sparkles, Swords, Users, Zap, X, Maximize2 } from 'lucide-react';
import { useLanguage } from '@/components/layout/language-provider';
import { ServerWidget } from './server-widget';

const features = [
  { icon: <Castle />, code: '01 / WORLD', title: 'A WORLD TO OWN', text: 'Build your place in a living world. Shape the landscape, create something lasting, and leave your mark.' },
  { icon: <Swords />, code: '02 / PROGRESSION', title: 'EARN YOUR LEGACY', text: 'Every adventure has a purpose. Progress through challenges, unlock rewards, and write your own path.' },
  { icon: <Users />, code: '03 / COMMUNITY', title: 'BETTER TOGETHER', text: 'Find your crew, take on the unknown, and turn random encounters into lifelong memories.' },
];

const categories = [
  { icon: <Crown />, name: 'RANKS', desc: 'Stand apart. Unlock more.', href: '/store?category=RANK', tone: 'violet' },
  { icon: <Gem />, name: 'CRATES & KEYS', desc: 'A little mystery goes far.', href: '/store?category=CRATE', tone: 'blue' },
  { icon: <Sparkles />, name: 'COSMETICS', desc: 'Make the world yours.', href: '/store?category=COSMETIC', tone: 'pink' },
  { icon: <Shield />, name: 'BUNDLES', desc: 'More value, one drop.', href: '/store?category=BUNDLE', tone: 'gold' },
];

export function AboutSection() {
  const { t } = useLanguage();
  return <section className="section about-section" id="about">
    <div className="wrap about-grid">
      <div className="section-heading" data-reveal><span className="eyebrow"><i />{t('discover')}</span><h2>{t('featured')}<br /><em>{t('experience')}</em></h2><p>{t('featuredText')}</p><Link href="/faq" className="text-link">Discover what makes KOMA different <ArrowUpRight size={16} /></Link></div>
      <div className="feature-stack">
        {features.map((feature, index) => <article key={feature.code} className="feature-card" data-reveal style={{ transitionDelay: `${index * 90}ms` }}><div className="feature-card-top"><span className="feature-icon">{feature.icon}</span><span className="feature-code">{feature.code}</span></div><h3>{feature.title}</h3><p>{feature.text}</p><span className="feature-index">0{index + 1}</span></article>)}
      </div>
    </div>
  </section>;
}

export function WorldsSection() {
  return <section className="section worlds-section">
    <div className="wrap">
      <div className="section-topline" data-reveal><div><span className="eyebrow"><i />THE EXPERIENCE</span><h2>BUILT FOR THE<br /><em>UNEXPECTED.</em></h2></div><p>One network. Countless ways to play. A universe that keeps getting bigger.</p></div>
      <div className="worlds-grid">
        <article className="world-card world-card-main" data-reveal><div className="world-art art-survival"><div className="sun-halo"/><div className="pixel-mountain mountain-a"/><div className="pixel-mountain mountain-b"/><div className="pixel-tower"/><div className="pixel-ground"/></div><div className="world-card-content"><span>01 — THE FRONTIER</span><h3>SURVIVAL<br /><em>REIMAGINED.</em></h3><p>Build, explore, and rise from nothing. The world is yours to shape.</p><Link href="/news" className="round-arrow" aria-label="Read about survival"><ArrowUpRight /></Link></div></article>
        <article className="world-card world-card-side" data-reveal><div className="world-art art-adventure"><div className="adventure-glow"/><div className="adventure-cube cube-a"/><div className="adventure-cube cube-b"/><div className="adventure-cube cube-c"/><div className="adventure-lines"/></div><div className="world-card-content"><span>02 — BEYOND THE KNOWN</span><h3>ADVENTURE<br /><em>AWAITS.</em></h3><p>Secrets, milestones, and new challenges around every corner.</p><Link href="/news" className="round-arrow" aria-label="Read about adventure"><ArrowUpRight /></Link></div></article>
      </div>
    </div>
  </section>;
}

export function StoreSection() {
  const { t } = useLanguage();
  return <section className="section store-section" id="store-preview"><div className="wrap">
    <div className="section-topline" data-reveal><div><span className="eyebrow"><i />THE KOMA STORE</span><h2>YOUR STYLE.<br /><em>YOUR STATUS.</em></h2></div><Link href="/store" className="button button-ghost">{t('viewStore')} <ArrowUpRight size={16} /></Link></div>
    <div className="category-grid">{categories.map((item, i) => <Link href={item.href} key={item.name} className={`category-card category-${item.tone}`} data-reveal style={{ transitionDelay: `${i * 80}ms` }}><div className="category-icon">{item.icon}</div><div><h3>{item.name}</h3><p>{item.desc}</p></div><ArrowUpRight className="category-arrow" size={18} /></Link>)}</div>
    <div className="store-note" data-reveal><span className="store-note-icon"><Zap size={17}/></span><div><strong>MADE FOR THE JOURNEY.</strong><p>Every purchase is linked to your account and delivered through verified server-side processing.</p></div><Link href="/store">Browse all items <ArrowUpRight size={14}/></Link></div>
  </div></section>;
}


const galleryItems = [
  { id: 'frontier', title: 'THE FRONTIER', subtitle: 'A world waiting to be shaped', theme: 'forest', caption: 'Concept artwork — replace with a real KOMA server screenshot before launch.' },
  { id: 'citadel', title: 'THE CITADEL', subtitle: 'Build beyond the ordinary', theme: 'citadel', caption: 'Concept artwork — replace with a real KOMA server screenshot before launch.' },
  { id: 'depths', title: 'THE DEPTHS', subtitle: 'There is always more below', theme: 'depths', caption: 'Concept artwork — replace with a real KOMA server screenshot before launch.' },
];

export function GallerySection() {
  const [active, setActive] = useState<(typeof galleryItems)[number] | null>(null);
  return <section className="section gallery-section"><div className="wrap"><div className="section-topline" data-reveal><div><span className="eyebrow"><i/>FRAGMENTS OF THE WORLD</span><h2>TAKE A CLOSER<br/><em>LOOK.</em></h2></div><p>Snapshots of the kind of world KOMA is built to become. Real server captures can be added from the admin media library.</p></div><div className="gallery-grid">{galleryItems.map((item,index)=><button key={item.id} className={`gallery-card gallery-${item.theme}`} data-reveal style={{transitionDelay:`${index*90}ms`}} onClick={()=>setActive(item)}><span className="gallery-art"><i/><i/><i/><i/><b/></span><span className="gallery-caption"><span>{item.subtitle}</span><strong>{item.title}</strong></span><span className="gallery-open"><Maximize2 size={15}/></span></button>)}</div></div>{active&&<div className="modal-backdrop" onClick={()=>setActive(null)}><div className="gallery-modal panel" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setActive(null)} aria-label="Close gallery"><X size={18}/></button><div className={`gallery-modal-art gallery-${active.theme}`}><span className="gallery-art"><i/><i/><i/><i/><b/></span></div><div className="gallery-modal-copy"><span className="eyebrow"><i/>WORLD ARCHIVE</span><h3>{active.title}</h3><p>{active.caption}</p></div></div></div>}</section>;
}

export function StatusSection() {
  return <section className="section status-section"><div className="wrap status-section-grid"><div data-reveal><span className="eyebrow"><i />NO GUESSWORK. JUST LIVE DATA.</span><h2>THE WORLD<br />IS <em>ACTIVE.</em></h2><p>Check the real-time pulse of KOMA before you jump in. Player counts and availability refresh automatically.</p><div className="status-legend"><span><i className="legend-online"/>Live connection</span><span><i className="legend-refresh"/>Refreshes every 30 seconds</span></div></div><div data-reveal><ServerWidget /></div></div></section>;
}

export function CommunitySection() {
  const { t } = useLanguage();
  return <section className="community-section"><div className="community-backdrop"/><div className="wrap community-inner" data-reveal><span className="eyebrow"><i />{t('community')}</span><h2>{t('communityTitle')}<br /><em>{t('communityTitle2')}</em></h2><p>Bring your best ideas, your biggest builds, and your favorite people.</p><div className="community-actions"><Link href="/register" className="button button-primary">CREATE YOUR ACCOUNT <ArrowUpRight size={16}/></Link><Link href="/support" className="button button-ghost">NEED A HAND? <ArrowUpRight size={16}/></Link></div><div className="community-decoration"><span>K</span><span>K</span><span>K</span></div></div></section>;
}
