/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  dshPiSidebar: [
    'index',
    'directory',
    {
      type: 'category',
      label: '快速开始',
      collapsed: false,
      link: { type: 'doc', id: 'getting-started/install' },
      items: ['getting-started/install'],
    },
    {
      type: 'category',
      label: '终端使用与工作流',
      collapsed: false,
      link: { type: 'doc', id: 'usage/index' },
      items: [
        'usage/index',
        'usage/interface',
        'usage/previews',
        'usage/composer',
        'usage/panels',
        'usage/sessions',
        'usage/orchestration',
        'usage/headless',
      ],
    },
    {
      type: 'category',
      label: '模型与凭据',
      collapsed: false,
      link: { type: 'doc', id: 'models/providers' },
      items: ['models/providers', 'models/credentials'],
    },
    {
      type: 'category',
      label: '事件与自动化',
      collapsed: false,
      link: { type: 'doc', id: 'usage/events/index' },
      items: [
        'usage/events/index',
        'usage/events/notify',
        'usage/events/feishu',
        'usage/events/triggers',
      ],
    },
    {
      type: 'category',
      label: '配置参考',
      collapsed: false,
      link: { type: 'doc', id: 'configuration/index' },
      items: [
        'configuration/index',
        'configuration/plugin',
        'configuration/terminal',
        'configuration/services',
      ],
    },
    {
      type: 'category',
      label: '运维与数据',
      collapsed: false,
      items: [
        'operations/data',
        'operations/maintenance',
        'operations/troubleshooting',
      ],
    },
    {
      type: 'category',
      label: '开发与参考',
      collapsed: true,
      items: ['reference/development', 'reference/demos'],
    },
  ],
};

module.exports = sidebars;
