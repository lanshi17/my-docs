import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';

export default function Home() {
  return (
    <Layout
      title="lanshi.dev Docs"
      description="Documentation hub for lanshi.dev projects"
    >
      <main className="docsHome">
        <header className="docsHome__masthead">
          <div>
            <h1>Documentation for lanshi.dev projects</h1>
            <p className="docsHome__lead">
              Versioned guides and references for tools shipped under
              lanshi.dev. Start with EvalKit, the reproducible AI evaluation
              framework.
            </p>
          </div>
        </header>

        <section
          className="docsHome__section"
          aria-labelledby="projects-heading"
        >
          <div className="docsHome__sectionHeader">
            <h2 id="projects-heading">Projects</h2>
            <Link
              className="pill pill--outline"
              href="https://github.com/lanshi17/EvalKit"
            >
              Repository
            </Link>
          </div>

          <article className="projectRow">
            <div className="projectRow__mark" aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4.75 4.75H14.5C17.2614 4.75 19.5 6.98858 19.5 9.75C19.5 12.5114 17.2614 14.75 14.5 14.75H9.25V17.25H19.25V19.25H4.75V4.75Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.25 8.75H13.5C14.4665 8.75 15.25 9.5335 15.25 10.5V11C15.25 11.9665 14.4665 12.75 13.5 12.75H9.25V8.75Z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <div className="projectRow__body">
              <h3>EvalKit</h3>
              <p>
                Reproducible AI evaluation with locked manifests, fail-closed
                verification, and zero-inference re-scoring.
              </p>
              <div className="projectRow__links">
                <Link to="/projects/evalkit/usage/">Usage guide</Link>
                <Link href="https://pypi.org/project/evalkit-core/">
                  PyPI
                </Link>
                <Link href="https://github.com/lanshi17/EvalKit/blob/master/SPEC.md">
                  SPEC
                </Link>
                <Link href="https://github.com/lanshi17/EvalKit/blob/master/docs/architecture/ARCH-001-evalkit-v1.md">
                  Architecture
                </Link>
              </div>
            </div>
            <Link className="pill pill--dark" to="/projects/evalkit/">
              Open docs
            </Link>
          </article>
        </section>

        <section className="docsHome__section" aria-labelledby="quick-access-heading">
          <div className="docsHome__sectionHeader">
            <h2 id="quick-access-heading">Quick access</h2>
          </div>
          <div className="quickLinkList">
            <Link className="quickLink" href="https://pypi.org/project/evalkit-core/">
              <span>
                <strong>Install from PyPI</strong>
                <small>evalkit-core · latest release</small>
              </span>
              <span className="quickLink__arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="quickLink" to="/projects/evalkit/usage/">
              <span>
                <strong>Usage guide</strong>
                <small>CLI, Python API, plugins, Slurm, troubleshooting</small>
              </span>
              <span className="quickLink__arrow" aria-hidden="true">→</span>
            </Link>
            <Link className="quickLink" href="https://github.com/lanshi17/EvalKit">
              <span>
                <strong>Source repository</strong>
                <small>Code, issues, and release history</small>
              </span>
              <span className="quickLink__arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="quickLink" href="https://github.com/lanshi17/EvalKit/blob/master/SPEC.md">
              <span>
                <strong>SPEC and contracts</strong>
                <small>Observable behavior, schemas, and acceptance gates</small>
              </span>
              <span className="quickLink__arrow" aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </main>
    </Layout>
  );
}
