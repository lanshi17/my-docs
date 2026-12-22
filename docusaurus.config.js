// @ts-check

const fs = require('node:fs');
const path = require('node:path');
const {lightTheme, darkTheme} = require('./src/utils/prismThemes');
const {loadRegisteredProjects} = require('./scripts/project-registry.cjs');

const projects = loadRegisteredProjects(__dirname);

for (const project of projects) {
  const sidebarPath = path.resolve(__dirname, project.sidebarPath);
  if (!fs.existsSync(sidebarPath)) {
    throw new Error(
      `Missing sidebar for project "${project.key}": ${project.sidebarPath}. ` +
        'Create it or run the docs sync workflow so a sidebar is generated.',
    );
  }
}

const docsProjects = projects.map((project) => ({
  key: project.key,
  title: project.title,
  routeBasePath: project.routeBasePath,
  path: project.docPath,
}));

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'lanshi.dev Docs',
  tagline: 'Project documentation hub',
  url: 'https://docs.lanshi.dev',
  baseUrl: '/',
  favicon: 'img/favicon.ico',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },
  customFields: {
    docsRepository: 'https://github.com/lanshi17/my-docs',
    projects,
    projectRepositories: Object.fromEntries(
      projects
        .filter((project) => project.repo)
        .map((project) => [project.key, project.repo]),
    ),
  },
  headTags: [
    {
      tagName: 'link',
      attributes: {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: '/img/apple-touch-icon.png',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'theme-color',
        content: '#5B58FF',
      },
    },
  ],
  presets: [
    [
      'classic',
      {
        docs: false,
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      },
    ],
  ],
  plugins: [
    [
      require.resolve('./plugins/doc-search'),
      {
        projects: docsProjects,
      },
    ],
    ...projects.map((project) => [
      '@docusaurus/plugin-content-docs',
      {
        id: `${project.key}-current`,
        path: project.docPath,
        routeBasePath: project.routeBasePath.replace(/^\/+/, ''),
        sidebarPath: path.resolve(__dirname, project.sidebarPath),
      },
    ]),
  ],
  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    prism: {
      theme: lightTheme,
      darkTheme,
    },
    navbar: {
      title: 'lanshi.dev Docs',
      logo: {
        alt: 'lanshi.dev Docs',
        src: 'img/mark.png',
        srcDark: 'img/mark.png',
        width: 28,
        height: 28,
      },
      items: [
        ...projects.map((project) => ({
          to: `${project.routeBasePath}/`,
          label: project.title,
        })),
        {
          type: 'custom-doc-search',
          position: 'right',
        },
        {
          type: 'custom-project-github',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
  },
};

module.exports = config;
