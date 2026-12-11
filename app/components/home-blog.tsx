import { getPublishedArticles, type PublicArticle } from "../articulos/articles-data";

export default async function HomeBlog() {
  const articles = await getPublishedArticles().catch(() => [] as PublicArticle[]);
  // Keep the most recent visible article from each clinical area, then fill a third place.
  const newestPsych = articles.find(item => item.category === "psicologia");
  const newestNeuro = articles.find(item => item.category === "neuropsicologia");
  const selected = [newestPsych, newestNeuro].filter((item): item is PublicArticle => Boolean(item));
  for (const article of articles) {
    if (selected.length >= 3) break;
    if (!selected.some(item => item.id === article.id)) selected.push(article);
  }
  selected.sort((a,b) => (Date.parse(b.published_at || b.updated_at) || 0) - (Date.parse(a.published_at || a.updated_at) || 0));
  return <section className="editorial-section home-blog-section" aria-labelledby="home-blog-title">
    <div className="editorial-wrap">
      <div className="home-blog-heading">
        <div><p className="editorial-section-eyebrow">Blog · Divulgación clínica</p><h2 id="home-blog-title">Comprender mejor la mente.</h2><p>Artículos propios sobre bienestar emocional, memoria y funcionamiento cognitivo, escritos desde la práctica clínica y la evidencia.</p></div>
        <a className="editorial-btn editorial-btn-secondary" href="/articulos/">Leer el blog →</a>
      </div>
      {selected.length ? <div className="home-blog-grid">
        {selected.map(article => <article className="home-blog-card" key={article.id}>
          {article.image_url ? <img src={article.image_url} alt={article.image_alt || ""} width="640" height="360" loading="lazy" decoding="async" /> : <div className="home-blog-card-no-image" aria-hidden="true"><span>CS</span><span>{article.category === "neuropsicologia" ? "Neuropsicología" : "Psicología"}</span></div>}
          <div className="home-blog-card-copy">
            <p className="home-blog-meta">{article.category === "neuropsicologia" ? "Neuropsicología" : "Psicología"}</p>
            <h3><a href={`/articulos/${encodeURIComponent(article.slug)}/`}>{article.title}</a></h3>
            {article.published_at && Number.isFinite(Date.parse(article.published_at)) ? <time dateTime={article.published_at}>{new Intl.DateTimeFormat("es-ES",{day:"numeric",month:"long",year:"numeric",timeZone:"Europe/Madrid"}).format(new Date(article.published_at))}</time> : null}
          </div>
        </article>)}
      </div> : null}
      <div className="home-blog-categories"><a href="/articulos/categoria/psicologia/">Artículos de psicología →</a><a href="/articulos/categoria/neuropsicologia/">Artículos de neuropsicología →</a></div>
    </div>
  </section>;
}
