import { PageHeading } from '@/components/ui/page-heading';
import { AccountClient } from '@/components/ui/account-client';
export const metadata = { title: 'Account dashboard' };
export default function AccountPage(){return <section className="page-shell"><div className="wrap"><PageHeading eyebrow="YOUR KOMA IDENTITY" title="PLAYER" accent="DASHBOARD." description="Your profile, activity, orders, and owned items in one secure place."/><AccountClient/></div></section>}
