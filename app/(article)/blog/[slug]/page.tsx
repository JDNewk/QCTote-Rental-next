import Link from "next/link";
import { notFound } from "next/navigation";
import { formatArticleDate, getArticleBySlug } from "@/lib/articles";

export const instant = false;
type BlogArticlePageProps = { params: Promise<{ slug: string }> };

export default async function ArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();
  const dateParts = [
    article.authorName,
    article.publishedAt && `Published ${formatArticleDate(article.publishedAt)}`,
    article.revisedAt && `Updated ${formatArticleDate(article.revisedAt)}`,
    article.readTime,
  ].filter(Boolean);
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <Link href="/blog" className="font-bold text-slate-600 hover:text-lime-600">← All articles</Link>
      <article className="mt-8">
        {article.category ? <p className="text-sm font-bold uppercase tracking-widest text-lime-600">{article.category}</p> : null}
        <h1 className="mt-3 text-4xl font-black text-slate-950 sm:text-5xl">{article.title}</h1>
        {article.subtitle ? <p className="mt-4 text-xl text-slate-600">{article.subtitle}</p> : null}
        <p className="mt-4 text-sm font-semibold text-slate-500">{dateParts.join(" · ")}</p>
        {article.imageUrl ? <img src={article.imageUrl} alt={article.title ?? "Article featured image"} className="mx-auto mt-8 max-h-[560px] w-full rounded-2xl object-contain sm:w-3/4" /> : null}
        <div className="article-content mt-10" dangerouslySetInnerHTML={{ __html: article.contentHtml ?? "" }} />
      </article>
      <section className="mt-12 rounded-2xl bg-slate-950 p-8 text-white"><h2 className="text-2xl font-black">Ready to Skip the Cardboard?</h2><p className="mt-2 text-slate-300">Reusable moving totes delivered to your door and picked up when you're done.</p><Link href="/reserve" className="mt-5 inline-block rounded-lg bg-lime-400 px-5 py-3 font-black text-slate-950">Reserve Your Totes</Link></section>
    </main>
  );
}
