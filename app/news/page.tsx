import { PageHeading } from '@/components/ui/page-heading';
import { NewsClient } from '@/components/ui/news-client';
export const metadata = { title: 'News & Updates' };
export default function NewsPage(){return <section className="page-shell"><div className="wrap"><PageHeading eyebrow="TRANSMISSION LOG" title="THE KOMA" accent="SIGNAL." description="Official announcements, world updates, maintenance notices, and stories from the community."/><NewsClient/></div></section>}
