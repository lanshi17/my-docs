import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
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

const projects = [
  {
    name: 'EvalKit',
    mark: 'E',
    accent: 'indigo',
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
    accent: 'pink',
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
    accent: 'sky',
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
    accent: 'sunny',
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
  {
    name: 'dsh-pi',
    mark: 'P',
    accent: 'indigo',
    href: '/projects/dsh-pi/',
    description:
      'Native fullscreen coding terminal and plugin for DeepSeek Harness: embedded previews, prompt prediction, provider catalog, orchestration, and Feishu task events.',
    links: [
      {label: 'Usage guide', to: '/projects/dsh-pi/usage/'},
      {label: '文档目录', to: '/projects/dsh-pi/directory/'},
      {
        label: 'Live demos',
        href: 'https://github.com/lanshi17/dsh-pi#live-demos',
      },
      {
        label: 'npm',
        href: 'https://www.npmjs.com/package/@deepseek-harness-pi/dsh-pi',
      },
      {label: 'GitHub', href: 'https://github.com/lanshi17/dsh-pi'},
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
          <div className="docsHome__intro">
            <h1>Documentation for lanshi.dev projects</h1>
            <p className="docsHome__lead">
              Versioned guides and references for tools shipped under
              lanshi.dev: EvalKit, lit-acquisition, Notification Hub,
              AutomatedPubMed, and dsh-pi.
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
