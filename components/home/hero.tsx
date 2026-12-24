'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Copy, Sparkles, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/layout/language-provider';
import { ServerWidget } from './server-widget';

const cubeVariants = {
  hidden: { opacity: 0, y: 35, rotateX: -18 },
  show: (i: number) => ({ opacity: 1, y: 0, rotateX: 0, transition: { delay: 0.18 + i * 0.07, duration: 0.8, ease: [0.2, 0.8, 0.2, 1] as const } })
};

export function Hero() {
  const { t, lang } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [ip, setIp] = useState('play.komamc.net');
  useEffect(() => { fetch('/api/server/status', { cache: 'no-store' }).then(r => r.json()).then(d => { if (d?.status?.host) setIp(d.status.host); }).catch(() => {}); }, []);
  const copyIp = async () => { try { await navigator.clipboard.writeText(ip); setCopied(true); window.setTimeout(() => setCopied(false), 1700); } catch {} };

  return <section className={`hero-section ${lang === 'fa' ? 'is-fa' : ''}`} id="top">
    <div className="hero-backdrop-grid" /><div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" />
    <div className="hero-noise" />
    <div className="hero-content wrap">
      <motion.div className="hero-copy" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.13 } } }}>
        <motion.div className="hero-kicker" variants={cubeVariants}><span className="kicker-mark"><Sparkles size={12} /></span>{t('heroEyebrow')}<span className="kicker-line" /></motion.div>
        <motion.h1 variants={cubeVariants}><span>{t('heroLine1')}</span><span className="gradient-word">{t('heroLine2')}</span></motion.h1>
        <motion.p className="hero-subtitle" variants={cubeVariants}>{t('heroSubtitle')}</motion.p>
        <motion.div className="hero-actions" variants={cubeVariants}>
          <button className="button button-primary" onClick={copyIp}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? t('copied') : t('join')}</button>
          <Link href="#about" className="button button-ghost">{t('explore')} <ArrowUpRight size={16} /></Link>
        </motion.div>
        <motion.div className="hero-address" variants={cubeVariants}><span className="address-pulse" />JAVA EDITION <b>·</b> {ip}<span className="address-copy" onClick={copyIp}><Copy size={12} /></span></motion.div>
      </motion.div>

      <div className="hero-art" aria-label="Abstract floating voxel landscape">
        <div className="art-light-beam" /><div className="art-ring art-ring-one" /><div className="art-ring art-ring-two" />
        <div className="voxel-platform platform-back" />
        <motion.div className="voxel voxel-large" initial={{ opacity: 0, y: 60, rotateY: -25 }} animate={{ opacity: 1, y: [0, -8, 0], rotateY: [-8, 0, -8] }} transition={{ opacity: { duration: 1 }, y: { duration: 6, repeat: Infinity, ease: 'easeInOut' }, rotateY: { duration: 9, repeat: Infinity, ease: 'easeInOut' } }}>
          <span className="voxel-face voxel-top" /><span className="voxel-face voxel-front" /><span className="voxel-face voxel-side" /><span className="voxel-emblem">K</span>
        </motion.div>
        <motion.div className="voxel voxel-small voxel-small-one" animate={{ y: [0, -16, 0], rotateZ: [0, 4, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}><i /><i /><i /></motion.div>
        <motion.div className="voxel voxel-small voxel-small-two" animate={{ y: [0, 12, 0], rotateZ: [0, -5, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}><i /><i /><i /></motion.div>
        <motion.div className="voxel voxel-mini voxel-mini-one" animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity }} />
        <motion.div className="voxel voxel-mini voxel-mini-two" animate={{ y: [0, 9, 0] }} transition={{ duration: 4.6, repeat: Infinity }} />
        <div className="hero-art-tag tag-one"><span />SURVIVAL / RPG</div><div className="hero-art-tag tag-two">EST. 2026 <b>—</b> KOMA</div>
        <div className="art-particles"><i /><i /><i /><i /><i /><i /><i /></div>
      </div>
      <motion.div className="hero-server-wrap" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.7 }}><ServerWidget compact /></motion.div>
    </div>
    <div className="hero-bottom wrap"><span>SCROLL TO EXPLORE</span><a href="#about" aria-label="Scroll down"><ArrowDown size={16} /></a><span className="hero-coordinates">WORLD 001 <b>·</b> 40° 42' N / 74° 00' W</span></div>
  </section>;
}
