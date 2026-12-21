import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';

const projects = [
  {
    name: 'EvalKit',
    description: 'Reproducible AI evaluation framework documentation.',
    to: '/projects/evalkit/',
  },
  {
    name: 'Ops Platform',
    description: 'Operations platform documentation and versioned guides.',
    to: '/projects/ops-platform/',
  },
  {
    name: 'AI Agent',
    description: 'AI agent platform documentation and versioned guides.',
    to: '/projects/ai-agent/',
  },
];

export default function Home() {
  return (
    <Layout
      title="lanshi.dev Docs"
      description="Documentation hub for lanshi.dev projects"
    >
      <header className="heroBanner">
        <div className="container">
          <h1>lanshi.dev Docs</h1>
          <p>Project documentation under /projects/&lt;project-name&gt;/.</p>
        </div>
      </header>
      <main className="container margin-vert--lg">
        <div className="projectCards">
          {projects.map((project) => (
            <div className="projectCard" key={project.name}>
              <h2>{project.name}</h2>
              <p>{project.description}</p>
              <Link className="button button--primary" to={project.to}>
                Open {project.name}
              </Link>
            </div>
          ))}
        </div>
      </main>
    </Layout>
  );
}
