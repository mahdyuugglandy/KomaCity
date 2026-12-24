import { Hero } from '@/components/home/hero';
import { AboutSection, WorldsSection, GallerySection, StoreSection, StatusSection, CommunitySection } from '@/components/home/sections';
import { ArrowUpRight, CalendarDays, Radio } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  return <>
    <Hero />
    <AboutSection />
    <WorldsSection />
    <GallerySection />
    <StatusSection />
    <StoreSection />
    <section className="section signal-section"><div className="wrap signal-layout"><div data-reveal><span className="eyebrow"><i />{`// TRANSMISSION LOG`}</span><h2>THE LATEST<br /><em>FROM KOMA.</em></h2><p>Updates from the world, notes from the team, and what comes next.</p></div><div className="signal-list" data-reveal><article className="signal-item"><span className="signal-date"><CalendarDays size={14}/>LATEST UPDATE</span><div><span className="signal-tag">SERVER NEWS</span><h3>Stay tuned for the next chapter.</h3><p>Official announcements and release notes will appear here once published by the team.</p></div><Link href="/news" aria-label="Open news"><ArrowUpRight size={18}/></Link></article><article className="signal-item"><span className="signal-date"><Radio size={14}/>COMMUNITY</span><div><span className="signal-tag">JOIN THE CONVERSATION</span><h3>Your story belongs in KOMA.</h3><p>Meet the team, share feedback, and get support from the community.</p></div><Link href="/support" aria-label="Open support"><ArrowUpRight size={18}/></Link></article><Link href="/news" className="signal-all">ALL TRANSMISSIONS <ArrowUpRight size={15}/></Link></div></div></section>
    <CommunitySection />
  </>;
}
