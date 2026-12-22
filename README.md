# docs.lanshi.dev

Multi-project documentation site built with Docusaurus 3 and deployed as a
single Vercel project.

## URL layout

- Landing page: `https://docs.lanshi.dev/`
- EvalKit: `https://docs.lanshi.dev/projects/evalkit/`
- Notification Hub: `https://docs.lanshi.dev/projects/notification-hub/`
- AutomatedPubMed: `https://docs.lanshi.dev/projects/automatedpubmed/`
- lit-acquisition: `https://docs.lanshi.dev/projects/lit-acquisition/`
- dsh-pi: `https://docs.lanshi.dev/projects/dsh-pi/`
Each docs plugin instance maps one project/version folder under `projects/` to
its `routeBasePath`, so version URLs stay explicit and independent per project.
Only projects with real documentation are registered; future projects map to
`/projects/<project-name>/` and optional `/projects/<project-name>/<version>/`
routes.

## Local development

```bash
npm install
npm run start
npm run build
npm test
```

`npm test` checks the local search index parser and verifies that every
registered project document is indexed. When `build/` exists, it also
validates every generated search route and heading anchor against the built
HTML.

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
3. Add the project to `docsProjects` in `docusaurus.config.js` so the local
   search index (Ctrl/Cmd+K) includes its docs, and add navigation links where
   appropriate.
4. Run `npm run build`.
