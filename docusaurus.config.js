// @ts-check

const {lightTheme, darkTheme} = require('./src/utils/prismThemes');

const docsProjects = [
  {key: 'evalkit', title: 'EvalKit', routeBasePath: '/projects/evalkit'},
  {
    key: 'notification-hub',
    title: 'Notification Hub',
    routeBasePath: '/projects/notification-hub',
  },
  {
    key: 'automatedpubmed',
    title: 'AutomatedPubMed',
    routeBasePath: '/projects/automatedpubmed',
  },
  {
    key: 'lit-acquisition',
    title: 'lit-acquisition',
    routeBasePath: '/projects/lit-acquisition',
  },
  {
    key: 'dsh-pi',
    title: 'dsh-pi',
    routeBasePath: '/projects/dsh-pi',
  },
];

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
      automatedpubmed: 'https://github.com/lanshi17/AutomatedPubMed',
      'lit-acquisition': 'https://github.com/lanshi17/lit-acquisition',
      'dsh-pi': 'https://github.com/lanshi17/dsh-pi',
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
      require.resolve('./plugins/doc-search'),
      {
        projects: docsProjects,
      },
    ],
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
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'automatedpubmed-current',
        path: 'projects/automatedpubmed/current',
        routeBasePath: 'projects/automatedpubmed',
        sidebarPath: require.resolve('./sidebars/automatedpubmed.js'),
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'lit-acquisition-current',
        path: 'projects/lit-acquisition/current',
        routeBasePath: 'projects/lit-acquisition',
        sidebarPath: require.resolve('./sidebars/lit-acquisition.js'),
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'dsh-pi-current',
        path: 'projects/dsh-pi/current',
        routeBasePath: 'projects/dsh-pi',
        sidebarPath: require.resolve('./sidebars/dsh-pi.js'),
      },
    ],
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
        { to: '/projects/evalkit/', label: 'EvalKit' },
        { to: '/projects/notification-hub/', label: 'Notification Hub' },
        { to: '/projects/automatedpubmed/', label: 'AutomatedPubMed' },
        { to: '/projects/lit-acquisition/', label: 'lit-acquisition' },
        { to: '/projects/dsh-pi/', label: 'dsh-pi' },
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
