const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const siteDir = path.resolve(__dirname, '..');
const docSearchPlugin = require('../plugins/doc-search');
const {loadRegisteredProjects} = require('../scripts/project-registry.cjs');
const {
  parseDocument,
  readFrontMatter,
  stripInlineMarkdown,
} = docSearchPlugin;

function countMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) {
    return 0;
  }
  let count = 0;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      count += countMarkdownFiles(entryPath);
    } else if (/\.mdx?$/.test(entry.name)) {
      count += 1;
    }
  }
  return count;
}

function loadConfiguredSearchPlugin() {
  const config = require('../docusaurus.config');
  const entry = config.plugins.find(
    (plugin) =>
      Array.isArray(plugin) &&
      typeof plugin[0] === 'string' &&
      plugin[0].includes('doc-search'),
  );
  assert.ok(entry, 'doc-search plugin is registered in docusaurus.config.js');
  assert.ok(Array.isArray(entry[1]?.projects), 'doc-search projects are configured');
  return entry[1];
}

async function loadRealPages() {
  const options = loadConfiguredSearchPlugin();
  const plugin = docSearchPlugin({siteDir}, options);
  const content = await plugin.loadContent();
  assert.ok(Array.isArray(content.pages), 'search plugin returns pages');
  return {pages: content.pages, options};
}

test('stripInlineMarkdown preserves inline-code identifiers', () => {
  assert.equal(
    stripInlineMarkdown('5.3 注入 Judge 与 `judge_config` **now**'),
    '5.3 注入 Judge 与 judge_config now',
  );
  assert.equal(
    stripInlineMarkdown('2.1 Agent 工具入口 `search_literature`'),
    '2.1 Agent 工具入口 search_literature',
  );
  assert.equal(stripInlineMarkdown('a_b stays literal'), 'a_b stays literal');
  assert.equal(
    stripInlineMarkdown('**bold** and _italic_ and [link](https://example.com)'),
    'bold and italic and link',
  );
});

test('readFrontMatter parses simple fields and leaves the body intact', () => {
  const {frontMatter, body} = readFrontMatter(
    ['---', 'id: fixture', 'title: "Fixture title"', 'slug: custom-slug', '---', '', '# Body'].join('\n'),
  );
  assert.deepEqual(frontMatter, {
    id: 'fixture',
    title: 'Fixture title',
    slug: 'custom-slug',
  });
  assert.equal(body.trim(), '# Body');
});

test('parseDocument builds sections, slugs, and cleaned search text', () => {
  const project = {key: 'fixture', title: 'Fixture'};
  const source = [
    '---',
    'id: fixture',
    'title: "Frontmatter title"',
    'slug: custom-slug',
    '---',
    '',
    '# Fixture `page_title`',
    '',
    'Intro paragraph with [a link](https://example.com) and `inline_key`.',
    '',
    '## 1. First `judge_config`',
    '',
    'Body text with **bold** and $VALUE.',
    '',
    '| key | value |',
    '| --- | --- |',
    '| timeout | 30 |',
    '',
    '```bash',
    'curl -H "Authorization: Bearer $TOKEN"',
    '```',
    '',
    '### Nested Section',
    '',
    'Some content here.',
    '',
    '## 1. First `judge_config`',
    '',
    'Duplicate heading content.',
  ].join('\n');

  const page = parseDocument({
    source,
    project,
    routeBasePath: '/projects/fixture',
    fileName: 'usage.md',
  });

  assert.equal(page.project, 'fixture');
  assert.equal(page.projectTitle, 'Fixture');
  assert.equal(page.title, 'Fixture page_title');
  assert.equal(page.href, '/projects/fixture/custom-slug/');
  assert.deepEqual(
    page.sections.map((section) => section.id),
    ['', '1-first-judge_config', 'nested-section', '1-first-judge_config-1'],
  );
  assert.equal(page.sections[0].heading, '');
  assert.match(page.sections[0].text, /a link/);
  assert.match(page.sections[0].text, /inline_key/);
  assert.doesNotMatch(page.sections[0].text, /\*\*/);
  assert.equal(page.sections[1].heading, '1. First judge_config');
  assert.match(page.sections[1].text, /bold and \$VALUE/);
  assert.match(page.sections[1].text, /key · value/);
  assert.match(page.sections[1].text, /timeout · 30/);
  assert.match(page.sections[1].text, /Authorization: Bearer \$TOKEN/);
  assert.equal(page.sections[2].heading, 'Nested Section');
  assert.equal(page.sections[3].text, 'Duplicate heading content.');
});

test('parseDocument falls back to filename slugs and frontmatter titles', () => {
  const project = {key: 'fixture', title: 'Fixture'};
  const source = ['---', 'title: Fallback title', '---', '', 'No H1 here.'].join('\n');

  const indexPage = parseDocument({
    source,
    project,
    routeBasePath: '/projects/fixture/',
    fileName: 'index.md',
  });
  const usagePage = parseDocument({
    source,
    project,
    routeBasePath: '/projects/fixture/',
    fileName: 'usage.md',
  });
  const nestedPage = parseDocument({
    source,
    project,
    routeBasePath: '/projects/fixture/',
    fileName: 'quickstart.md',
    relativePath: 'usage/quickstart.md',
  });

  assert.equal(indexPage.href, '/projects/fixture/');
  assert.equal(indexPage.title, 'Fallback title');
  assert.equal(usagePage.href, '/projects/fixture/usage/');
  assert.equal(usagePage.title, 'Fallback title');
  assert.equal(nestedPage.href, '/projects/fixture/usage/quickstart/');
});

test('parseDocument maps nested docs and folder indexes to Docusaurus routes', () => {
  const project = {key: 'fixture', title: 'Fixture'};
  const source = ['# Nested', '', '## Section', '', 'Nested body.'].join('\n');

  const nestedPage = parseDocument({
    source,
    project,
    routeBasePath: '/projects/fixture',
    fileName: 'guide.md',
    relativePath: 'usage/guide.md',
  });
  const folderIndex = parseDocument({
    source,
    project,
    routeBasePath: '/projects/fixture',
    fileName: 'index.md',
    relativePath: 'usage/index.md',
  });

  assert.equal(nestedPage.href, '/projects/fixture/usage/guide/');
  assert.equal(folderIndex.href, '/projects/fixture/usage/');
});

test('search index covers every registered project document', async () => {
  const {pages, options} = await loadRealPages();
  const configuredKeys = [...new Set(options.projects.map((project) => project.key))].sort();
  const projectDir = path.join(siteDir, 'projects');
  const docsProjectKeys = fs
    .readdirSync(projectDir, {withFileTypes: true})
    .filter(
      (entry) =>
        entry.isDirectory() &&
        fs.existsSync(path.join(projectDir, entry.name, 'project.json')),
    )
    .map((entry) => entry.name)
    .sort();

  assert.deepEqual(configuredKeys, docsProjectKeys, 'all projects with docs are registered for search');
  assert.equal(new Set(pages.map((page) => page.href)).size, pages.length, 'search routes are unique');

  for (const project of options.projects) {
    const projectPages = pages.filter((page) => page.project === project.key);
    const docsDir = path.join(
      siteDir,
      project.path || path.join('projects', project.key, 'current'),
    );
    assert.equal(
      projectPages.length,
      countMarkdownFiles(docsDir),
      `every markdown file in ${project.key} is indexed`,
    );
    for (const page of projectPages) {
      assert.ok(page.title.trim().length > 0, `${page.href} has a title`);
      assert.ok(page.sections.length > 0, `${page.href} has sections`);
      assert.ok(page.href.startsWith(project.routeBasePath), `${page.href} uses project route`);
      const ids = page.sections.map((section) => section.id).filter(Boolean);
      assert.equal(new Set(ids).size, ids.length, `${page.href} section ids are unique`);
      for (const section of page.sections) {
        assert.equal(typeof section.heading, 'string');
        assert.equal(typeof section.text, 'string');
        assert.ok(section.heading || section.text, `${page.href} section has content`);
      }
    }
  }
});

test('project registry metadata loads consistently for every registered project', () => {
  const projects = loadRegisteredProjects(siteDir);
  const keys = projects.map((project) => project.key);
  for (const expectedKey of [
    'evalkit',
    'notification-hub',
    'automatedpubmed',
    'lit-acquisition',
    'dsh-pi',
  ]) {
    assert.ok(keys.includes(expectedKey), `${expectedKey} is registered`);
  }
  const routes = new Set();
  for (const project of projects) {
    assert.ok(project.title);
    assert.ok(project.description);
    assert.ok(project.mark);
    assert.ok(!routes.has(project.routeBasePath), `${project.routeBasePath} is unique`);
    routes.add(project.routeBasePath);
    assert.ok(
      fs.existsSync(path.join(siteDir, project.sidebarPath)),
      `sidebar exists for ${project.key}`,
    );
    assert.ok(
      fs.existsSync(path.join(siteDir, 'projects', project.key, 'project.json')),
      `project.json exists for ${project.key}`,
    );
  }
});

test('search index keeps inline-code heading anchors stable', async () => {
  const {pages} = await loadRealPages();
  const evalRagPlugin = pages.find(
    (page) =>
      page.project === 'evalkit' &&
      page.href === '/projects/evalkit/usage/rag-qa-plugin/',
  );
  const litUsage = pages.find(
    (page) =>
      page.project === 'lit-acquisition' &&
      page.href === '/projects/lit-acquisition/usage/',
  );
  assert.ok(evalRagPlugin);
  assert.ok(litUsage);

  const judgeSection = evalRagPlugin.sections.find(
    (section) => section.heading === '5.3 注入 Judge 与 judge_config',
  );
  assert.ok(judgeSection, 'judge_config heading is indexed');
  assert.equal(judgeSection.id, '53-注入-judge-与-judge_config');
  assert.match(judgeSection.text, /judge_config/);

  const searchSection = litUsage.sections.find((section) =>
    section.heading.startsWith('2.1 Agent 工具入口'),
  );
  assert.ok(searchSection, 'search_literature heading is indexed');
  assert.equal(searchSection.id, '21-agent-工具入口-search_literature');
  assert.match(searchSection.text, /search_literature/);
});

const buildDir = path.join(siteDir, 'build');

test(
  'search routes and heading anchors match built HTML',
  {skip: !fs.existsSync(buildDir)},
  async () => {
    const {pages} = await loadRealPages();
    for (const page of pages) {
      const htmlPath = path.join(buildDir, page.href, 'index.html');
      assert.ok(fs.existsSync(htmlPath), `built page exists for ${page.href}`);
      const html = fs.readFileSync(htmlPath, 'utf8');
      const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
      for (const section of page.sections) {
        if (section.id) {
          assert.ok(
            ids.has(section.id),
            `anchor ${page.href}#${section.id} exists in built HTML`,
          );
        }
      }
    }
  },
);
