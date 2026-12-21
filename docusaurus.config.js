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
  customFields: {
    docsRepository: 'https://github.com/lanshi17/my-docs',
    projectRepositories: {
      evalkit: 'https://github.com/lanshi17/EvalKit',
    },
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
        sidebarPath: require.resolve('./sidebars/evalkit.js'),
      },
    ],
  ],
  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'lanshi.dev Docs',
      logo: {
        alt: 'lanshi.dev Docs',
        src: 'img/mark.svg',
        srcDark: 'img/mark.svg',
        width: 28,
        height: 28,
      },
      items: [
        { to: '/projects/evalkit/', label: 'EvalKit' },
        {
          type: 'custom-project-github',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'light',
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
              href: 'https://github.com/lanshi17/EvalKit',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} lanshi.dev`,
    },
  },
};

module.exports = config;
