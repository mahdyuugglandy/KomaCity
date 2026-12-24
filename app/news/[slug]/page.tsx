import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
export const dynamic = 'force-dynamic';
export default async function NewsArticlePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 let article;
 try{article=await prisma.newsArticle.findFirst({where:{slug,status:'PUBLISHED',publishedAt:{lte:new Date()}},include:{author:{select:{username:true}}}})}catch{article=null}
 if(!article)notFound();
 return <article className="page-shell"><div className="wrap" style={{maxWidth:850}}><a href="/news" className="text-link" style={{marginBottom:25}}>← BACK TO TRANSMISSIONS</a><div className="page-heading"><span className="eyebrow"><i/>{article.category} · {article.publishedAt?.toLocaleDateString()}</span><h1>{article.title}</h1><p>{article.excerpt}</p><span className="muted" style={{fontSize:10}}>BY {article.author.username}</span></div>{article.coverImage&&<img src={article.coverImage} alt="" style={{width:'100%',maxHeight:400,objectFit:'cover',borderRadius:16,marginBottom:30}}/>}<div className="panel panel-pad article-content" style={{whiteSpace:'pre-wrap',color:'#c7c0d1',lineHeight:2,fontSize:13}}>{article.body}</div></div></article>
}
