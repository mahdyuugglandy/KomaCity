'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Newspaper } from 'lucide-react';

type Article = { slug:string; title:string; excerpt:string; coverImage:string|null; category:string; publishedAt:string|null; author:{username:string}; };
export function NewsClient() {
  const [articles,setArticles]=useState<Article[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{fetch('/api/news',{cache:'no-store'}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);setArticles(d.articles)}).catch(e=>setError(e.message||'News unavailable')).finally(()=>setLoading(false));},[]);
  return <>{loading?<div className="panel empty-state">LOADING TRANSMISSIONS…</div>:error?<div className="panel empty-state"><Newspaper/><h3>News is unavailable.</h3><p>{error}</p></div>:articles.length===0?<div className="panel empty-state"><Newspaper/><h3>No transmissions yet.</h3><p>Official updates and announcements will show here after the team publishes them.</p></div>:<div className="news-grid">{articles.map((article)=> <article className="news-card" key={article.slug}><div className="news-cover">{article.coverImage?<img src={article.coverImage} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}}/>:'K'}</div><div className="news-body"><span>{article.category.toUpperCase()} · {article.publishedAt?new Date(article.publishedAt).toLocaleDateString():'—'}</span><h3>{article.title}</h3><p>{article.excerpt}</p><Link href={`/news/${article.slug}`}>READ TRANSMISSION <ArrowUpRight size={14}/></Link></div></article>)}</div>}</>;
}
