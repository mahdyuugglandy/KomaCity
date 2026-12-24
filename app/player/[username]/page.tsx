import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { formatPlaytime } from '@/lib/format';
import { PlayerSkinViewer } from '@/components/ui/player-skin-viewer';
export const dynamic = 'force-dynamic';
export default async function PlayerPage({params}:{params:Promise<{username:string}>}){
 const {username}=await params;
 let user:any=null;
 try{user=await prisma.user.findFirst({where:{username:{equals:decodeURIComponent(username),mode:'insensitive'},status:'ACTIVE'},select:{username:true,minecraftUuid:true,currentRank:true,createdAt:true,stats:true,achievements:{orderBy:{unlockedAt:'desc'},take:12}}})}catch{}
 if(!user)notFound();
 const s=user.stats;
 return <section className="page-shell"><div className="wrap"><div className="page-heading"><span className="eyebrow"><i/>PUBLIC PLAYER ID</span><h1>{user.username.toUpperCase()}<em> PROFILE.</em></h1><p>A snapshot of this player’s verified KOMA journey and achievements.</p></div><div className="player-profile"><aside className="panel player-hero-card"><div className="player-skin"><PlayerSkinViewer username={user.username} uuid={user.minecraftUuid}/></div><h2>{user.username}</h2><p>{user.currentRank}</p><span className="status-badge">KOMA PLAYER</span><div style={{marginTop:18,color:'#827a90',fontSize:9}}>JOINED {user.createdAt.toLocaleDateString()}</div></aside><div><div className="stat-grid"><div className="stat-card"><span>PLAYTIME</span><strong>{formatPlaytime(s?.playtimeSecs||0)}</strong></div><div className="stat-card"><span>KILLS</span><strong>{s?.kills??0}</strong></div><div className="stat-card"><span>DEATHS</span><strong>{s?.deaths??0}</strong></div><div className="stat-card"><span>WINS</span><strong>{s?.wins??0}</strong></div><div className="stat-card"><span>COINS</span><strong>{Number(s?.money||0).toLocaleString()}</strong></div><div className="stat-card"><span>LAST SEEN</span><strong style={{fontSize:13}}>{s?.lastSeenAt?s.lastSeenAt.toLocaleDateString():'—'}</strong></div></div><div className="panel panel-pad" style={{marginTop:15}}><h3 className="panel-title">Achievements</h3>{user.achievements.length===0?<div className="empty-state" style={{padding:22}}><p>Achievements will appear as they are unlocked in-game and synced by KOMA Bridge.</p></div>:user.achievements.map((a:any)=><div className="ticket-row" key={a.id}><div><strong>{a.title}</strong><span>{a.description}</span></div><span className="status-badge">UNLOCKED</span></div>)}</div></div></div></div></section>
}
