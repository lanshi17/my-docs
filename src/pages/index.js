import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {openSearch} from '@site/src/components/DocSearch/DocSearchDialog';

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4 4" />
    </svg>
  );
}

function formatProjectNames(names) {
  if (names.length <= 1) {
    return names.join('');
  }
  if (names.length === 2) {
    return `${names[0]} and ${names[1]}`;
  }
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  const projects = (siteConfig.customFields?.projects ?? []).map((project) => ({
    name: project.title,
    mark: project.mark,
    accent: project.accent,
    href: `${project.routeBasePath}/`,
    description: project.description,
    links: project.links ?? [],
  }));
  const projectNames = projects.map((project) => project.name);

  return (
    <Layout
      title="lanshi.dev Docs"
      description="Documentation hub for lanshi.dev projects"
    >
      <main className="docsHome">
        <header className="docsHome__masthead">
          <div className="docsHome__intro">
            <h1>Documentation for lanshi.dev projects</h1>
            <p className="docsHome__lead">
              Versioned guides and references for tools shipped under
              lanshi.dev: {formatProjectNames(projectNames)}.
            </p>
            <div className="docsHome__actions">
              <button
                type="button"
                className="pill pill--dark docsHome__searchCta"
                onClick={openSearch}
              >
                <SearchIcon />
                <span>Search docs</span>
              </button>
            </div>
          </div>
          <div className="docsHome__mascot" aria-hidden="true">
            <div className="docsHome__speechBubble">
              Pick a project and dive in!
            </div>
            <div className="docsHome__mascotFrame">
              <img src="/img/mark.png" alt="" width="176" height="176" />
            </div>
            <span className="docsHome__sparkle docsHome__sparkle--one">
              ✦
            </span>
            <span className="docsHome__sparkle docsHome__sparkle--two">
              ✧
            </span>
          </div>
        </header>

        <section
          className="docsHome__section"
          aria-labelledby="projects-heading"
        >
          <div className="docsHome__sectionHeader">
            <h2 id="projects-heading">Projects</h2>
          </div>

          <div className="projectList">
            {projects.map((project) => (
              <article
                className={`projectRow projectRow--${project.accent}`}
                key={project.name}
              >
                <div className="projectRow__mark" aria-hidden="true">
                  <span>{project.mark}</span>
                </div>
                <div className="projectRow__body">
                  <h3>
                    <Link className="projectRow__title" to={project.href}>
                      {project.name}
                    </Link>
                  </h3>
                  <p>{project.description}</p>
                  {project.links.length > 0 && (
                    <div className="projectRow__links">
                      {project.links.map((link) => (
                        <Link
                          key={link.label}
                          {...(link.to ? {to: link.to} : {href: link.href})}
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
                <Link className="pill pill--dark" to={project.href}>
                  Open docs
                </Link>
              </article>
            ))}
          </div>
        </section>
      </main>
    </Layout>
  );
}
