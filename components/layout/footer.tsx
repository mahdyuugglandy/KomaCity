'use client';

import Link from 'next/link';
import { ArrowUpRight, Instagram, MessageCircle, Youtube, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

export function Footer() {
  const [ip, setIp] = useState('play.komamc.net');
  useEffect(() => { fetch('/api/server/status', { cache: 'no-store' }).then(r => r.json()).then(d => { if (d?.status?.host) setIp(d.status.host); }).catch(() => {}); }, []);
  return <footer className="site-footer">
    <div className="footer-glow" />
    <div className="footer-main">
      <div className="footer-brand-col">
        <Link className="brand footer-brand" href="/"><span className="brand-mark"><svg viewBox="0 0 42 42"><path d="M8 5h7v13L28 5h9L22 20l15 17H27L15 23v14H8z" fill="currentColor"/></svg></span><span className="brand-word">KOMA<span>MC</span></span></Link>
        <p>A world built by players, shaped by stories, and powered by community. Your next chapter begins in KOMA.</p>
        <div className="social-row"><a href="https://discord.com" target="_blank" rel="noreferrer" aria-label="Discord"><MessageCircle size={17} /></a><a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a><a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube"><Youtube size={17} /></a></div>
      </div>
      <div className="footer-links"><h4>EXPLORE</h4><Link href="/#about">About KOMA</Link><Link href="/store">The Store</Link><Link href="/leaderboard">Leaderboard</Link><Link href="/news">News & updates</Link></div>
      <div className="footer-links"><h4>COMMUNITY</h4><Link href="/rules">Server rules</Link><Link href="/staff">Meet the team</Link><Link href="/faq">FAQ center</Link><Link href="/support">Support center</Link></div>
      <div className="footer-server"><span className="eyebrow">FIND YOUR WAY IN</span><h3>THE WORLD IS<br /><em>WAITING.</em></h3><div className="footer-ip"><span>{ip}</span><button onClick={() => navigator.clipboard.writeText(ip)} aria-label="Copy server IP"><Copy size={15} /></button></div><span className="footer-status"><i /> Status updates live</span></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} KOMA Network. All rights reserved.</span><div><Link href="/rules">Terms & rules</Link><Link href="/privacy">Privacy</Link><span>Not affiliated with Mojang or Microsoft.</span></div><a href="#top" className="back-top-link">BACK TO TOP ↑</a></div>
  </footer>;
}
