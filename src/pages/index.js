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
              lanshi.dev: EvalKit, lit-acquisition, Notification Hub, and
              AutomatedPubMed.
            </p>
          </div>
        </header>

        <section
          className="docsHome__section"
          aria-labelledby="projects-heading"
        >
          <div className="docsHome__sectionHeader">
            <h2 id="projects-heading">Projects</h2>
            <div className="docsHome__sectionActions">
              <Link
                className="pill pill--outline"
                href="https://github.com/lanshi17/EvalKit"
              >
                EvalKit repo
              </Link>
              <Link
                className="pill pill--outline"
                href="https://github.com/lanshi17/lit-acquisition"
              >
                lit-acquisition repo
              </Link>
              <Link
                className="pill pill--outline"
                href="https://github.com/lanshi17/my_vps_infra"
              >
                Notification Hub repo
              </Link>
              <Link
                className="pill pill--outline"
                href="https://github.com/lanshi17/AutomatedPubMed"
              >
                AutomatedPubMed repo
              </Link>
            </div>
          </div>

          <article className="projectRow">
            <div className="projectRow__mark" aria-hidden="true">
              <img src="/img/mark.png" alt="" width="48" height="48" />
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

          <article className="projectRow">
            <div className="projectRow__mark" aria-hidden="true">
              <img src="/img/mark.png" alt="" width="48" height="48" />
            </div>
            <div className="projectRow__body">
              <h3>Notification Hub</h3>
              <p>
                Unified notification gateway with preset/level routing,
                WebSocket delivery, action links, and signed callbacks.
              </p>
              <div className="projectRow__links">
                <Link to="/projects/notification-hub/usage/">
                  Usage guide
                </Link>
                <Link href="https://notify.lanshi.dev/health">
                  Health check
                </Link>
                <Link href="https://github.com/lanshi17/my_vps_infra">
                  Repository
                </Link>
              </div>
            </div>
            <Link className="pill pill--dark" to="/projects/notification-hub/">
              Open docs
            </Link>
          </article>

          <article className="projectRow">
            <div className="projectRow__mark" aria-hidden="true">
              <img src="/img/mark.png" alt="" width="48" height="48" />
            </div>
            <div className="projectRow__body">
              <h3>AutomatedPubMed</h3>
              <p>
                Entitlement-aware PubMed PDF retrieval over a real Chrome
                session, with search-to-download pipelines, sharded resumable
                runs, and an MCP server.
              </p>
              <div className="projectRow__links">
                <Link to="/projects/automatedpubmed/usage/">
                  Usage guide
                </Link>
                <Link href="https://github.com/lanshi17/AutomatedPubMed">
                  Repository
                </Link>
                <Link href="https://github.com/lanshi17/AutomatedPubMed/blob/master/README.md">
                  README
                </Link>
              </div>
            </div>
            <Link className="pill pill--dark" to="/projects/automatedpubmed/">
              Open docs
            </Link>
          </article>

          <article className="projectRow">
            <div className="projectRow__mark" aria-hidden="true">
              <img src="/img/mark.png" alt="" width="48" height="48" />
            </div>
            <div className="projectRow__body">
              <h3>lit-acquisition</h3>
              <p>
                Multilingual biomedical literature acquisition across 18+
                providers, with citation-graph traversal and an optional HTTP
                service.
              </p>
              <div className="projectRow__links">
                <Link to="/projects/lit-acquisition/usage/">Usage guide</Link>
                <Link href="https://pypi.org/project/lit-acquisition/">
                  PyPI
                </Link>
                <Link href="https://github.com/lanshi17/lit-acquisition/blob/master/README.md">
                  README
                </Link>
                <Link href="https://github.com/lanshi17/lit-acquisition/blob/master/server/README.md">
                  HTTP service
                </Link>
              </div>
            </div>
            <Link className="pill pill--dark" to="/projects/lit-acquisition/">
              Open docs
            </Link>
          </article>
        </section>

        <section className="docsHome__section" aria-labelledby="quick-access-heading">
          <div className="docsHome__sectionHeader">
            <h2 id="quick-access-heading">Quick access</h2>
          </div>
          <div className="quickLinkList">
            <Link className="quickLink" to="/projects/evalkit/usage/">
              <span>
                <strong>EvalKit usage guide</strong>
                <small>CLI, Python API, plugins, Slurm, troubleshooting</small>
              </span>
              <span className="quickLink__arrow" aria-hidden="true">→</span>
            </Link>
            <Link className="quickLink" to="/projects/lit-acquisition/usage/">
              <span>
                <strong>lit-acquisition usage guide</strong>
                <small>Search workflows, citation graph, HTTP service, Docker</small>
              </span>
              <span className="quickLink__arrow" aria-hidden="true">→</span>
            </Link>
            <Link className="quickLink" to="/projects/notification-hub/usage/">
              <span>
                <strong>Notification Hub guide</strong>
                <small>API contract, channels, WebSocket, actions, callbacks</small>
              </span>
              <span className="quickLink__arrow" aria-hidden="true">→</span>
            </Link>
            <Link className="quickLink" to="/projects/automatedpubmed/usage/">
              <span>
                <strong>AutomatedPubMed guide</strong>
                <small>Publisher matrix, search pipeline, MCP server, SDK</small>
              </span>
              <span className="quickLink__arrow" aria-hidden="true">→</span>
            </Link>
            <Link className="quickLink" href="https://pypi.org/project/evalkit-core/">
              <span>
                <strong>Install EvalKit from PyPI</strong>
                <small>evalkit-core · latest release</small>
              </span>
              <span className="quickLink__arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="quickLink" href="https://pypi.org/project/lit-acquisition/">
              <span>
                <strong>Install lit-acquisition from PyPI</strong>
                <small>lit-acquisition · latest release</small>
              </span>
              <span className="quickLink__arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="quickLink" href="https://github.com/lanshi17/EvalKit">
              <span>
                <strong>EvalKit source repository</strong>
                <small>Code, issues, and release history</small>
              </span>
              <span className="quickLink__arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="quickLink" href="https://github.com/lanshi17/lit-acquisition">
              <span>
                <strong>lit-acquisition source repository</strong>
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
