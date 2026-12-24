import { PageHeading } from '@/components/ui/page-heading';
import { AdminClient } from '@/components/ui/admin-client';
import { AdminOperations } from '@/components/ui/admin-operations';
export const metadata = { title: 'Admin Control Center' };
export default function AdminPage(){return <section className="page-shell"><div className="wrap"><PageHeading eyebrow="RESTRICTED AREA" title="COMMAND" accent="CENTER." description="A role-protected control surface for KOMA operations. All changes are validated and audited on the server."/><AdminClient/><div style={{marginTop:24}}><AdminOperations/></div></div></section>}
