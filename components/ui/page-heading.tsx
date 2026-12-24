export function PageHeading({ eyebrow, title, accent, description }: { eyebrow: string; title: string; accent?: string; description: string }) {
  return <div className="page-heading"><span className="eyebrow"><i />{eyebrow}</span><h1>{title} {accent && <em>{accent}</em>}</h1><p>{description}</p></div>;
}
