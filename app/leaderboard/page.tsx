import { PageHeading } from '@/components/ui/page-heading';
import { LeaderboardClient } from '@/components/ui/leaderboard-client';
export const metadata = { title: 'Leaderboard' };
export default function LeaderboardPage(){return <section className="page-shell"><div className="wrap"><PageHeading eyebrow="THE HALL OF LEGENDS" title="PROVE YOUR" accent="PLACE." description="A live ranking built from verified Minecraft Bridge statistics. The board updates as player data is synced."/><LeaderboardClient/></div></section>}
