import { PageHeading } from '@/components/ui/page-heading';
import { prisma } from '@/lib/prisma';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Staff Team' };
export default async function StaffPage(){
 let staff:any[]=[];
 try{staff=await prisma.user.findMany({where:{status:'ACTIVE',role:{in:['HELPER','MODERATOR','ADMIN','OWNER']}},select:{username:true,role:true,currentRank:true},orderBy:{role:'desc'},take:40})}catch{}
 return <section className="page-shell"><div className="wrap"><PageHeading eyebrow="THE PEOPLE BEHIND THE WORLD" title="MEET THE" accent="TEAM." description="The people who keep KOMA welcoming, fair, and running smoothly."/>{staff.length===0?<div className="panel empty-state"><h3>Staff profiles will appear here.</h3><p>Team members are displayed from active staff accounts in the KOMA database.</p></div>:<div className="staff-grid">{staff.map((member)=><article className="panel staff-card" key={member.username}><div className="staff-avatar">{member.username.slice(0,1).toUpperCase()}</div><span className="eyebrow"><i/>{member.role}</span><h3>{member.username}</h3><p>{member.currentRank} · KOMA Team</p></article>)}</div>}</div></section>
}
