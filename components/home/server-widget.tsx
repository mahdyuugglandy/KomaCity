'use client';

import { useEffect, useState } from 'react';
import { Activity, ArrowUpRight, Check, Copy, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import type { MinecraftStatus } from '@/lib/server-status';
import { useLanguage } from '@/components/layout/language-provider';

const fallback: MinecraftStatus = { configured: false, online: null, host: null, port: 25565, checkedAt: new Date(0).toISOString() };

export function ServerWidget({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<MinecraftStatus>(fallback);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const response = await fetch('/api/server/status', { cache: 'no-store' });
        const result = await response.json();
        if (alive && result.ok) setStatus(result.status as MinecraftStatus);
      } catch {
        if (alive) setStatus({ ...fallback, error: 'Could not reach the status service.' });
      } finally { if (alive) setLoading(false); }
    };
    load();
    const timer = window.setInterval(load, 30000);
    return () => { alive = false; window.clearInterval(timer); };
  }, []);

  const ip = status.host || 'play.komamc.net';
  const online = status.online === true;
  const stateLabel = !status.configured ? t('unconfigured') : status.online === null ? 'CHECKING' : online ? t('online') : t('offline');
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${ip}${status.port !== 25565 ? `:${status.port}` : ''}`); setCopied(true); window.setTimeout(() => setCopied(false), 1500); }
    catch { setCopied(false); }
  };

  return <div className={`server-widget ${compact ? 'server-widget-compact' : ''}`}>
    <div className="server-widget-top"><div className="server-widget-label"><span className={`status-dot ${online ? 'online' : status.online === false ? 'offline' : 'unknown'}`} /><span>{stateLabel}</span></div><span className="server-updated">{loading ? 'SYNCING' : 'LIVE STATUS'}</span></div>
    <div className="server-widget-main">
      <div><span className="server-number">{status.players?.online ?? '—'}<small>{status.players?.max ? ` / ${status.players.max}` : ''}</small></span><span className="server-caption">{t('players')}</span></div>
      <div className="server-mini-metrics"><div><span>VERSION</span><strong>{status.version || '—'}</strong></div><div><span>LATENCY</span><strong>{status.latencyMs != null ? `${status.latencyMs} ms` : '—'}</strong></div></div>
    </div>
    <div className="server-ip-row"><div><span>SERVER ADDRESS</span><strong>{ip}{status.port !== 25565 ? `:${status.port}` : ''}</strong></div><button onClick={copy} className="copy-ip-button">{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? t('copied') : t('copy')}</button></div>
    {!status.configured && <p className="server-config-note">Set <code>MINECRAFT_SERVER_HOST</code> in <code>.env</code> to connect live status.</p>}
    {status.configured && status.error && <p className="server-config-note">Status unavailable: {status.error}</p>}
  </div>;
}

export function ServerStatusPill() {
  const [status, setStatus] = useState<MinecraftStatus>(fallback);
  useEffect(() => {
    let active = true;
    const run = async () => { try { const r = await fetch('/api/server/status', { cache: 'no-store' }); const d = await r.json(); if (active && d.ok) setStatus(d.status); } catch {} };
    run(); const id = window.setInterval(run, 30000); return () => { active = false; window.clearInterval(id); };
  }, []);
  const cls = status.online ? 'online' : status.online === false ? 'offline' : 'unknown';
  return <span className={`nav-server-pill ${cls}`}><i />{status.online ? `${status.players?.online ?? 0} ONLINE` : status.online === false ? 'SERVER OFFLINE' : 'SERVER STATUS'}</span>;
}
