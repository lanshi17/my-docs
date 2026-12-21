// @ts-check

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
    projectRepositories: {
      evalkit: 'https://github.com/lanshi17/EvalKit',
      'notification-hub': 'https://github.com/lanshi17/my_vps_infra',
    },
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
      '@docusaurus/plugin-content-docs',
      {
        id: 'evalkit-current',
        path: 'projects/evalkit/current',
        routeBasePath: 'projects/evalkit',
        sidebarPath: require.resolve('./sidebars/evalkit.js'),
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'notification-hub-current',
        path: 'projects/notification-hub/current',
        routeBasePath: 'projects/notification-hub',
        sidebarPath: require.resolve('./sidebars/notification-hub.js'),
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
        src: 'img/mark.png',
        srcDark: 'img/mark.png',
        width: 28,
        height: 28,
      },
      items: [
        { to: '/projects/evalkit/', label: 'EvalKit' },
        { to: '/projects/notification-hub/', label: 'Notification Hub' },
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
