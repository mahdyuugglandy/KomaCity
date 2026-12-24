import { PageHeading } from '@/components/ui/page-heading';
import { FAQList } from '@/components/ui/faq-list';
export const metadata = { title: 'FAQ' };
export default function FAQPage(){return <section className="page-shell"><div className="wrap"><PageHeading eyebrow="QUICK ANSWERS" title="QUESTIONS?" accent="ANSWERED." description="Find clear answers about joining KOMA, accounts, purchases, gameplay, and support."/><FAQList/></div></section>}
