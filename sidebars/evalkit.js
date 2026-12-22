/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  evalkitSidebar: [
    { type: 'doc', id: 'index', label: 'Overview' },
    {
      type: 'category',
      label: 'Usage Guide',
      link: { type: 'doc', id: 'usage' },
      items: [
        {
          type: 'category',
          label: 'Getting Started',
          items: [
            { type: 'doc', id: 'usage/quickstart', label: 'Quick Start' },
          ],
        },
        {
          type: 'category',
          label: 'CLI Workflows',
          items: [
            { type: 'doc', id: 'usage/cli-rag-qa', label: 'RAG QA via CLI' },
            {
              type: 'doc',
              id: 'usage/cli-benchmark',
              label: 'Declarative Benchmark',
            },
            { type: 'doc', id: 'usage/cli-ie', label: 'IE via CLI' },
          ],
        },
        {
          type: 'category',
          label: 'Python API',
          items: [
            { type: 'doc', id: 'usage/python-api', label: 'Python API' },
            {
              type: 'doc',
              id: 'usage/runtime-config',
              label: 'Runtime Config & Target Protocol',
            },
          ],
        },
        {
          type: 'category',
          label: 'Plugins',
          items: [
            { type: 'doc', id: 'usage/rag-qa-plugin', label: 'RAG QA Plugin' },
            { type: 'doc', id: 'usage/ie-plugin', label: 'IE Plugin' },
          ],
        },
        {
          type: 'category',
          label: 'Operations',
          items: [
            {
              type: 'doc',
              id: 'usage/runner-ledger-slurm',
              label: 'Runner, Ledger & Slurm',
            },
            {
              type: 'doc',
              id: 'usage/custom-plugins',
              label: 'Custom Plugins',
            },
          ],
        },
        {
          type: 'category',
          label: 'Reference',
          items: [
            {
              type: 'doc',
              id: 'usage/cli-reference',
              label: 'CLI Reference',
            },
            {
              type: 'doc',
              id: 'usage/testing-governance',
              label: 'Testing & Governance',
            },
            {
              type: 'doc',
              id: 'usage/troubleshooting',
              label: 'Troubleshooting',
            },
            {
              type: 'doc',
              id: 'usage/migration',
              label: 'Migration & Target Semantics',
            },
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Release Notes',
      link: { type: 'doc', id: 'releases' },
      items: [
        { type: 'doc', id: 'releases/1-2', label: '1.2.x' },
        { type: 'doc', id: 'releases/1-1', label: '1.1.x' },
        { type: 'doc', id: 'releases/1-0', label: '1.0.x' },
      ],
    },
  ],
};

module.exports = sidebars;
