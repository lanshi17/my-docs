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
  ],
  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'lanshi.dev Docs',
      items: [
        { to: '/projects/evalkit/', label: 'EvalKit' },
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
