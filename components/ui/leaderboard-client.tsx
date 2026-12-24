'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Crown, Search, ChevronLeft, ChevronRight, Trophy } from 'lucide-react';
import { formatPlaytime } from '@/lib/format';

type Player = { username:string; rank:string; playtimeSecs:number; kills:number; deaths:number; wins:number; money:number; };
const categories = [{id:'playtime',label:'TOP PLAYTIME',field:'Playtime'},{id:'kills',label:'TOP KILLS',field:'Kills'},{id:'wins',label:'HIGHEST WINS',field:'Wins'},{id:'richest',label:'RICHEST',field:'Money'},{id:'active',label:'MOST ACTIVE',field:'Last seen'}];

export function LeaderboardClient() {
  const [category,setCategory] = useState('playtime');
  const [query,setQuery] = useState('');
  const [page,setPage] = useState(1);
  const [players,setPlayers] = useState<Player[]>([]);
  const [total,setTotal] = useState(0);
  const [pages,setPages] = useState(1);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  useEffect(()=>{let active=true;const timer=window.setTimeout(async()=>{setLoading(true);setError('');try{const p=new URLSearchParams({category,page:String(page)});if(query.trim())p.set('q',query.trim());const r=await fetch(`/api/leaderboard?${p}`,{cache:'no-store'});const d=await r.json();if(!r.ok)throw new Error(d.error);if(active){setPlayers(d.players);setTotal(d.total);setPages(d.pages);}}catch(e){if(active)setError(e instanceof Error?e.message:'Could not load leaderboard.');}finally{if(active)setLoading(false);}},180);return()=>{active=false;clearTimeout(timer);}},[category,page,query]);
  const metric = (p:Player) => category==='kills'?p.kills:category==='wins'?p.wins:category==='richest'?p.money:category==='active'?'—':formatPlaytime(p.playtimeSecs);
  return <div>
    <div className="panel panel-pad" style={{marginBottom:20}}><div className="podium"><div className="podium-card"><Trophy size={18} className="podium-crown"/><strong>{players[1]?.username||'—'}</strong><span>2ND PLACE</span></div><div className="podium-card first"><Crown size={24} className="podium-crown"/><strong>{players[0]?.username||'—'}</strong><span>1ST PLACE</span></div><div className="podium-card"><Trophy size={18} className="podium-crown"/><strong>{players[2]?.username||'—'}</strong><span>3RD PLACE</span></div></div><div className="muted" style={{fontSize:9,textAlign:'center'}}>Podium reflects the selected category and the first page of verified player stats.</div></div>
    <div className="page-toolbar"><div className="filter-list" style={{display:'flex',flexWrap:'wrap'}}>{categories.map((c)=><button key={c.id} className={category===c.id?'active':''} onClick={()=>{setCategory(c.id);setPage(1);}}>{c.label}</button>)}</div><div className="search-field"><Search size={14}/><input value={query} onChange={(e)=>{setQuery(e.target.value);setPage(1);}} placeholder="Find a player..."/></div></div>
    <div className="panel" style={{overflowX:'auto'}}>{error?<div className="empty-state"><h3>Leaderboard unavailable</h3><p>{error}</p></div>:loading?<div className="empty-state">SYNCING PLAYER STATISTICS…</div>:players.length===0?<div className="empty-state"><Trophy/><h3>No player statistics yet.</h3><p>Once KOMA Bridge syncs player activity, real rankings will appear here.</p></div>:<table className="leaderboard-table"><thead><tr><th>RANK</th><th>PLAYER</th><th>SERVER RANK</th><th>{categories.find(c=>c.id===category)?.field.toUpperCase()}</th><th className="hide-mobile">DEATHS</th></tr></thead><tbody>{players.map((p,i)=><tr key={p.username}><td className="rank-number">#{(page-1)*20+i+1}</td><td><Link href={`/player/${encodeURIComponent(p.username)}`} className="player-link"><span className="player-avatar">{p.username.slice(0,1).toUpperCase()}</span>{p.username}</Link></td><td><span className="status-badge">{p.rank}</span></td><td>{metric(p)}</td><td className="hide-mobile">{p.deaths.toLocaleString()}</td></tr>)}</tbody></table>}</div>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:16}}><span className="muted" style={{fontSize:10}}>{total.toLocaleString()} PLAYERS · PAGE {page} OF {pages}</span><div style={{display:'flex',gap:7}}><button className="button button-ghost button-small" disabled={page<=1} onClick={()=>setPage((x)=>Math.max(1,x-1))}><ChevronLeft size={14}/> PREVIOUS</button><button className="button button-ghost button-small" disabled={page>=pages} onClick={()=>setPage((x)=>Math.min(pages,x+1))}>NEXT <ChevronRight size={14}/></button></div></div>
  </div>;
}
