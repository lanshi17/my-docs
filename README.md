# docs.lanshi.dev

Multi-project documentation site built with Docusaurus 3 and deployed as a
single Vercel project.

## URL layout

- Landing page: `https://docs.lanshi.dev/`
- EvalKit: `https://docs.lanshi.dev/projects/evalkit/`
- Ops Platform latest: `https://docs.lanshi.dev/projects/ops-platform/`
- Ops Platform 1.0: `https://docs.lanshi.dev/projects/ops-platform/1.0/`
- Ops Platform 2.0: `https://docs.lanshi.dev/projects/ops-platform/2.0/`
- AI Agent latest: `https://docs.lanshi.dev/projects/ai-agent/`
- AI Agent 1.0: `https://docs.lanshi.dev/projects/ai-agent/1.0/`

Each docs plugin instance maps one project/version folder under `projects/` to
its `routeBasePath`, so version URLs stay explicit and independent per project.

## Local development

```bash
npm install
npm run start
npm run build
```

## Vercel

One Vercel project serves this repository with:

- Build command: `npm run build`
- Output directory: `build`
- Framework preset: Docusaurus
- Domain: `docs.lanshi.dev` (add the domain in Vercel and configure the
  required DNS record for `docs.lanshi.dev`)

`vercel.json` captures the build settings. Deployment requires an authenticated
Vercel session or `VERCEL_TOKEN`.

## Adding a project/version

1. Add markdown under `projects/<project>/current/` or
   `projects/<project>/versions/<version>/`.
2. Add a `@docusaurus/plugin-content-docs` entry in `docusaurus.config.js` with
   `path` and `routeBasePath: "projects/<project>"` (or
   `projects/<project>/<version>`).
3. Add navigation links where appropriate and run `npm run build`.
