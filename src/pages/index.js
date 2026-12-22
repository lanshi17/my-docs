import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';

const projects = [
  {
    name: 'EvalKit',
    mark: 'E',
    href: '/projects/evalkit/',
    description:
      'Reproducible AI evaluation with locked manifests, fail-closed verification, and zero-inference re-scoring.',
    links: [
      {label: 'Usage guide', to: '/projects/evalkit/usage/'},
      {label: 'PyPI', href: 'https://pypi.org/project/evalkit-core/'},
      {
        label: 'SPEC',
        href: 'https://github.com/lanshi17/EvalKit/blob/master/SPEC.md',
      },
      {
        label: 'Architecture',
        href: 'https://github.com/lanshi17/EvalKit/blob/master/docs/architecture/ARCH-001-evalkit-v1.md',
      },
      {label: 'GitHub', href: 'https://github.com/lanshi17/EvalKit'},
    ],
  },
  {
    name: 'Notification Hub',
    mark: 'N',
    href: '/projects/notification-hub/',
    description:
      'Unified notification gateway with preset/level routing, WebSocket delivery, action links, and signed callbacks.',
    links: [
      {label: 'Usage guide', to: '/projects/notification-hub/usage/'},
      {label: 'Health check', href: 'https://notify.lanshi.dev/health'},
      {
        label: 'GitHub',
        href: 'https://github.com/lanshi17/my_vps_infra',
      },
    ],
  },
  {
    name: 'AutomatedPubMed',
    mark: 'A',
    href: '/projects/automatedpubmed/',
    description:
      'Entitlement-aware PubMed PDF retrieval over a real Chrome session, with search-to-download pipelines, sharded resumable runs, and an MCP server.',
    links: [
      {label: 'Usage guide', to: '/projects/automatedpubmed/usage/'},
      {
        label: 'README',
        href: 'https://github.com/lanshi17/AutomatedPubMed/blob/master/README.md',
      },
      {
        label: 'GitHub',
        href: 'https://github.com/lanshi17/AutomatedPubMed',
      },
    ],
  },
  {
    name: 'lit-acquisition',
    mark: 'L',
    href: '/projects/lit-acquisition/',
    description:
      'Multilingual biomedical literature acquisition across 18+ providers, with citation-graph traversal and an optional HTTP service.',
    links: [
      {label: 'Usage guide', to: '/projects/lit-acquisition/usage/'},
      {label: 'PyPI', href: 'https://pypi.org/project/lit-acquisition/'},
      {
        label: 'README',
        href: 'https://github.com/lanshi17/lit-acquisition/blob/master/README.md',
      },
      {
        label: 'HTTP service',
        href: 'https://github.com/lanshi17/lit-acquisition/blob/master/server/README.md',
      },
      {
        label: 'GitHub',
        href: 'https://github.com/lanshi17/lit-acquisition',
      },
    ],
  },
];

export default function Home() {
  return (
    <Layout
      title="lanshi.dev Docs"
      description="Documentation hub for lanshi.dev projects"
    >
      <main className="docsHome">
        <header className="docsHome__masthead">
          <h1>Documentation for lanshi.dev projects</h1>
          <p className="docsHome__lead">
            Versioned guides and references for tools shipped under
            lanshi.dev: EvalKit, lit-acquisition, Notification Hub, and
            AutomatedPubMed.
          </p>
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
              <article className="projectRow" key={project.name}>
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
