import { PageHeading } from '@/components/ui/page-heading';
import { SupportClient } from '@/components/ui/support-client';
export const metadata = { title: 'Support Center' };
export default function SupportPage(){return <section className="page-shell"><div className="wrap"><PageHeading eyebrow="PLAYER CARE" title="WE'VE GOT" accent="YOUR BACK." description="Open a support request, explain what happened, and follow the conversation from your KOMA account."/><SupportClient/></div></section>}
