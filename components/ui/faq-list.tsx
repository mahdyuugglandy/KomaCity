'use client';

import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
const faqs = [
  { category: 'Getting started', q: 'How do I join the KOMA server?', a: 'Open Minecraft Java Edition, choose Multiplayer, add a server, and enter the address shown in the live server widget. The status panel on the homepage tells you when the server is reachable.' },
  { category: 'Getting started', q: 'Which Minecraft versions are supported?', a: 'The supported version is displayed from the live server status integration when available. Check the homepage status panel before connecting.' },
  { category: 'Account', q: 'Why should I create a website account?', a: 'Your KOMA account connects your public profile, player statistics, store purchases, owned items, and support tickets in one place.' },
  { category: 'Store', q: 'When will my purchase be delivered?', a: 'A purchase is delivered only after the payment provider confirms it through a verified server-side webhook. Pending or failed payments do not grant items.' },
  { category: 'Store', q: 'Can I get a refund?', a: 'Refund eligibility depends on the published store policy and local consumer rules. Open a support ticket with your order number so the team can review it.' },
  { category: 'Gameplay', q: 'How do I report a player?', a: 'Create a support ticket under Player Report and include the username, approximate time, and any relevant evidence. Do not post private information publicly.' },
  { category: 'Technical', q: 'The server is online but I cannot connect. What should I do?', a: 'Confirm your Minecraft version, check the exact server address, restart the game, and try again. If the issue continues, open a technical support ticket with the error message.' },
  { category: 'Rules', q: 'Where can I read the server rules?', a: 'The complete rules are organized by category on the Rules page. Use its search field to find a specific topic.' },
];

export function FAQList() {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<number | null>(0);
  const results = useMemo(() => faqs.filter((item) => `${item.q} ${item.a} ${item.category}`.toLowerCase().includes(query.toLowerCase())), [query]);
  return <div className="faq-list-wrap"><div className="page-toolbar"><div className="search-field"><Search size={15}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search frequently asked questions..." /></div><span className="muted" style={{fontSize:10}}>{results.length} ARTICLES</span></div><div className="faq-list">{results.map((item, index) => <article className={`faq-item ${active === index ? 'open' : ''}`} key={item.q}><button className="faq-question" onClick={() => setActive(active === index ? null : index)}><span><small style={{display:'block',color:'#a780d8',fontSize:8,letterSpacing:'.13em',marginBottom:4}}>{item.category.toUpperCase()}</small>{item.q}</span><Plus size={17}/></button><div className="faq-answer"><div><p>{item.a}</p></div></div></article>)}{results.length === 0 && <div className="panel empty-state"><Search/><h3>No matching questions</h3><p>Try another keyword or open a support ticket and the team will help you out.</p></div>}</div></div>;
}
