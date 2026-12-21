// @ts-check

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'lanshi.dev Docs',
  tagline: 'Project documentation hub',
  url: 'https://docs.lanshi.dev',
  baseUrl: '/',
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
      '@docusaurus/plugin-content-docs',
      {
        id: 'evalkit-current',
        path: 'projects/evalkit/current',
        routeBasePath: 'projects/evalkit',
        sidebarPath: false,
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'ops-platform-current',
        path: 'projects/ops-platform/current',
        routeBasePath: 'projects/ops-platform',
        sidebarPath: false,
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'ops-platform-1-0',
        path: 'projects/ops-platform/versions/1.0',
        routeBasePath: 'projects/ops-platform/1.0',
        sidebarPath: false,
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'ops-platform-2-0',
        path: 'projects/ops-platform/versions/2.0',
        routeBasePath: 'projects/ops-platform/2.0',
        sidebarPath: false,
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'ai-agent-current',
        path: 'projects/ai-agent/current',
        routeBasePath: 'projects/ai-agent',
        sidebarPath: false,
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'ai-agent-1-0',
        path: 'projects/ai-agent/versions/1.0',
        routeBasePath: 'projects/ai-agent/1.0',
        sidebarPath: false,
      },
    ],
  ],
  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'lanshi.dev Docs',
      items: [
        { to: '/projects/evalkit/', label: 'EvalKit' },
        { to: '/projects/ops-platform/', label: 'Ops Platform' },
        { to: '/projects/ai-agent/', label: 'AI Agent' },
        {
          href: 'https://github.com/lanshi17',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Projects',
          items: [
            { label: 'EvalKit', to: '/projects/evalkit/' },
            { label: 'Ops Platform', to: '/projects/ops-platform/' },
            { label: 'AI Agent', to: '/projects/ai-agent/' },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'GitHub',
              href: 'https://github.com/lanshi17',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} lanshi.dev`,
    },
  },
};

module.exports = config;
