import { informationPages, site } from './siteContent';

export default function InformationPage({ path }) {
  const page = informationPages[path];
  return <>
    <header className="header wrap"><a className="brand" href="/">VaKey<span className="brand-dot">.</span></a><a className="button small" href={site.download}>Download for Windows</a></header>
    <main className="information-page wrap">
      <h1>{page.title}</h1>
      <p className="information-date">Updated {site.updated}</p>
      {page.sections.map(section => <section key={section.heading}>
        <h2>{section.heading}</h2><p>{section.text}</p>
        {section.link && <a className="text-link" href={section.link.url}>{section.link.label}</a>}
      </section>)}
    </main>
    <footer className="footer wrap"><a href="/">Home</a><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a></footer>
  </>;
}
