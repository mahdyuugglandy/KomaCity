import { Suspense } from 'react';
import { PageHeading } from '@/components/ui/page-heading';
import { StoreClient } from '@/components/ui/store-client';
export const metadata = { title: 'Store' };
export default function StorePage(){return <section className="page-shell"><div className="wrap"><PageHeading eyebrow="THE KOMA STORE" title="GEAR UP." accent="STAND OUT." description="Find your next upgrade. Every product is backed by server-validated pricing and account-bound delivery."/><Suspense fallback={<div className="panel empty-state">LOADING STORE…</div>}><StoreClient/></Suspense></div></section>}
