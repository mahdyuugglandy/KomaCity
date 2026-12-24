import { PageHeading } from '@/components/ui/page-heading';
import { RulesClient } from '@/components/ui/rules-client';
export const metadata = { title: 'Rules' };
export default function RulesPage(){return <section className="page-shell"><div className="wrap"><PageHeading eyebrow="THE KOMA CODE" title="PLAY FAIR." accent="PLAY FREE." description="A shared world works when everyone respects it. Read the rules before you begin, and help keep KOMA welcoming for every player."/><RulesClient/></div></section>}
