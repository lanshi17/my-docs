import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const {KEY_PATTERN, normalizeProject, normalizeRouteBasePath} = require('./project-registry.cjs');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      continue;
    }
    const name = arg.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      args[name] = next;
      i += 1;
    } else {
      args[name] = true;
    }
  }
  return args;
}

function slugifyKey(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function camelCase(value) {
  const camel = value.replace(/-([a-z0-9])/g, (_, char) => char.toUpperCase());
  return /^[A-Za-z_$]/.test(camel) ? camel : `project${camel}`;
}

function assertInside(baseDir, targetPath, label) {
  const base = path.resolve(baseDir) + path.sep;
  const target = path.resolve(targetPath);
  if (!target.startsWith(base)) {
    throw new Error(`Refusing to write ${label} outside the site directory: ${target}`);
  }
}

function parseFrontMatter(content) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(content);
  const frontMatter = {};
  if (!match) {
    return {frontMatter, body: content, hasFrontMatter: false};
  }
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (field) {
      frontMatter[field[1]] = field[2].trim().replace(/^['"]|['"]$/g, '');
    }
  }
  return {frontMatter, body: content.slice(match[0].length), hasFrontMatter: true};
}

function inlineText(text) {
  return text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_~]/g, '')
    .trim();
}

function extractHeading(content) {
  const match = /^#\s+(.+?)\s*#*$/m.exec(content);
  return match ? inlineText(match[1]) : '';
}

function ensureIndexFrontMatter(content, title) {
  const {frontMatter, hasFrontMatter} = parseFrontMatter(content);
  if (!hasFrontMatter) {
    return [
      '---',
      'id: index',
      `title: ${JSON.stringify(title)}`,
      'slug: /',
      '---',
      '',
      content,
    ].join('\n');
  }
  if (frontMatter.slug !== undefined) {
    return content;
  }
  return content.replace(/^---\r?\n/, '---\nslug: /\n');
}

function listSourceFiles(sourceDir, rootDir = sourceDir) {
  const files = [];
  for (const entry of fs.readdirSync(sourceDir, {withFileTypes: true})) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') {
      continue;
    }
    const absolutePath = path.join(sourceDir, entry.name);
    const relativePath = path.relative(rootDir, absolutePath).split(path.sep).join('/');
    if (entry.isDirectory()) {
      files.push(...listSourceFiles(absolutePath, rootDir));
    } else if (entry.isFile()) {
      if (relativePath === 'project.json') {
        continue;
      }
      files.push({absolutePath, relativePath});
    }
  }
  return files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
}

function pageRoute(basePath, relativePath, slug) {
  const relativeWithoutExt = relativePath.replace(/\.mdx?$/, '');
  const defaultSlug = relativeWithoutExt.replace(/(^|\/)index$/, '');
  const raw = slug ?? defaultSlug;
  const normalized = raw.replace(/^\/+|\/+$/g, '');
  return `${basePath}/${normalized}${normalized ? '/' : ''}`;
}

function derivePages(markdownFiles, basePath) {
  const pages = markdownFiles.map(({relativePath, content}) => {
    const {frontMatter, body} = parseFrontMatter(content);
    const isIndex = relativePath === 'index.md' || relativePath === 'index.mdx';
    const fallbackTitle = path.basename(relativePath).replace(/\.mdx?$/, '');
    const heading = extractHeading(body);
    const label =
      frontMatter.sidebar_label ||
      frontMatter.title ||
      heading ||
      (isIndex ? 'Overview' : fallbackTitle);
    const position = Number(frontMatter.sidebar_position);
    return {
      relativePath,
      isIndex,
      label,
      href: pageRoute(basePath, relativePath, frontMatter.slug),
      position: Number.isFinite(position) ? position : Number.POSITIVE_INFINITY,
    };
  });
  return pages.sort((a, b) => {
    if (a.isIndex !== b.isIndex) {
      return a.isIndex ? -1 : 1;
    }
    if (a.position !== b.position) {
      return a.position - b.position;
    }
    return a.relativePath.localeCompare(b.relativePath);
  });
}

function buildDefaultLinks(pages, repo, includeOverview) {
  const links = [];
  if (includeOverview) {
    const indexPage = pages.find((page) => page.isIndex);
    if (indexPage) {
      links.push({label: 'Overview', to: indexPage.href});
    }
  }
  const nonIndexPages = pages.filter((page) => !page.isIndex);
  const featured = [...nonIndexPages].sort((a, b) => {
    const score = (page) =>
      /\/usage\/$/.test(page.href) || /usage|使用指南/i.test(page.label) ? 0 : 1;
    return score(a) - score(b);
  });
  for (const page of featured.slice(0, 3)) {
    links.push({label: page.label, to: page.href});
  }
  if (repo) {
    links.push({label: 'GitHub', href: repo});
  }
  return links;
}

function writeAutogeneratedSidebar(siteDir, sidebarPath, key) {
  const absolutePath = path.join(siteDir, sidebarPath);
  assertInside(siteDir, absolutePath, 'sidebar');
  if (fs.existsSync(absolutePath)) {
    return false;
  }
  fs.mkdirSync(path.dirname(absolutePath), {recursive: true});
  const sidebarName = `${camelCase(key)}Sidebar`;
  const content = `/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */\nconst sidebars = {\n  ${sidebarName}: [\n    {\n      type: 'autogenerated',\n      dirName: '.',\n    },\n  ],\n};\n\nmodule.exports = sidebars;\n`;
  fs.writeFileSync(absolutePath, content);
  return true;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const siteDir = path.resolve(args['site-dir'] || process.cwd());
  const sourceDir = path.resolve(args.source || 'site-docs');
  const clean = Boolean(args.clean);

  if (!fs.existsSync(sourceDir) || !fs.statSync(sourceDir).isDirectory()) {
    throw new Error(`Source docs directory does not exist: ${sourceDir}`);
  }

  const sourceProjectPath = path.join(sourceDir, 'project.json');
  const sourceMeta = fs.existsSync(sourceProjectPath)
    ? JSON.parse(fs.readFileSync(sourceProjectPath, 'utf8'))
    : {};
  const sourceRepository =
    args['source-repository'] ||
    process.env.SOURCE_REPOSITORY ||
    process.env.GITHUB_REPOSITORY ||
    '';

  let key = args['project-key'] || sourceMeta.key || '';
  if (!key && sourceRepository) {
    key = slugifyKey(sourceRepository.split('/')[1] || sourceRepository);
  }
  if (!key || !KEY_PATTERN.test(key)) {
    throw new Error(
      `Cannot determine a valid project key (got "${key || ''}"). Pass --project-key or set project.json.key.`,
    );
  }

  const existingProjectPath = path.join(siteDir, 'projects', key, 'project.json');
  const existing = fs.existsSync(existingProjectPath)
    ? JSON.parse(fs.readFileSync(existingProjectPath, 'utf8'))
    : {};

  const routeBasePath = normalizeRouteBasePath(
    sourceMeta.routeBasePath || existing.routeBasePath,
    key,
  );
  const docPath = (
    sourceMeta.docPath ||
    existing.docPath ||
    `projects/${key}/current`
  )
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '');
  const sidebarPath = (
    sourceMeta.sidebarPath ||
    existing.sidebarPath ||
    `sidebars/${key}.js`
  )
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '');
  const targetDocsDir = path.join(siteDir, docPath);
  assertInside(siteDir, targetDocsDir, 'docs');

  const files = listSourceFiles(sourceDir);
  const markdownEntries = files
    .filter((file) => /\.mdx?$/.test(file.relativePath))
    .map((file) => ({
      ...file,
      content: fs.readFileSync(file.absolutePath, 'utf8'),
    }));
  if (markdownEntries.length === 0) {
    throw new Error(
      `No Markdown or MDX files found under ${sourceDir}. Add site-ready docs (for example index.md and usage.md).`,
    );
  }

  const title =
    sourceMeta.title || existing.title || slugifyKey(key) || key;
  const description =
    sourceMeta.description ||
    existing.description ||
    `Documentation for ${title}.`;
  const repo =
    sourceMeta.repo ||
    existing.repo ||
    (sourceRepository ? `https://github.com/${sourceRepository}` : '');

  if (clean && fs.existsSync(targetDocsDir)) {
    fs.rmSync(targetDocsDir, {recursive: true, force: true});
  }
  fs.mkdirSync(targetDocsDir, {recursive: true});

  const hasRootIndex = markdownEntries.some(
    (file) => file.relativePath === 'index.md' || file.relativePath === 'index.mdx',
  );

  const copiedMarkdown = [];
  for (const file of files) {
    const destination = path.join(targetDocsDir, file.relativePath);
    assertInside(siteDir, destination, 'docs file');
    fs.mkdirSync(path.dirname(destination), {recursive: true});
    if (/\.mdx?$/.test(file.relativePath)) {
      let content = fs.readFileSync(file.absolutePath, 'utf8');
      if (file.relativePath === 'index.md' || file.relativePath === 'index.mdx') {
        content = ensureIndexFrontMatter(content, title);
      }
      fs.writeFileSync(destination, content);
      copiedMarkdown.push({relativePath: file.relativePath, content});
    } else {
      fs.copyFileSync(file.absolutePath, destination);
    }
  }

  let pages = derivePages(copiedMarkdown, routeBasePath);

  if (!hasRootIndex) {
    const generatedIndex = [
      '---',
      'id: index',
      `title: ${JSON.stringify(title)}`,
      'slug: /',
      '---',
      '',
      `# ${title}`,
      '',
      description,
      '',
      '## Documentation',
      '',
      ...pages.map((page) => `- [${page.label}](${page.href})`),
      '',
    ].join('\n');
    fs.writeFileSync(path.join(targetDocsDir, 'index.md'), generatedIndex);
    pages = [
      {
        relativePath: 'index.md',
        isIndex: true,
        label: 'Overview',
        href: `${routeBasePath}/`,
        position: Number.NEGATIVE_INFINITY,
      },
      ...pages,
    ];
  }

  const generatedLinks = buildDefaultLinks(pages, repo, false);
  const generatedFooterLinks = buildDefaultLinks(pages, repo, true);
  const project = normalizeProject(
    {
      key,
      title,
      description,
      mark: sourceMeta.mark || existing.mark,
      accent: sourceMeta.accent || existing.accent,
      order: sourceMeta.order ?? existing.order ?? 100,
      repo,
      routeBasePath,
      docPath,
      sidebarPath,
      links: sourceMeta.links ?? existing.links ?? generatedLinks,
      footerLinks:
        sourceMeta.footerLinks ?? existing.footerLinks ?? generatedFooterLinks,
    },
    key,
    siteDir,
  );

  const projectFile = path.join(siteDir, 'projects', key, 'project.json');
  assertInside(siteDir, projectFile, 'project metadata');
  fs.mkdirSync(path.dirname(projectFile), {recursive: true});
  fs.writeFileSync(projectFile, `${JSON.stringify(project, null, 2)}\n`);

  const createdSidebar = writeAutogeneratedSidebar(
    siteDir,
    project.sidebarPath,
    project.key,
  );

  const summary = {
    projectKey: project.key,
    title: project.title,
    docs: pages.length,
    files: files.length,
    routeBasePath: project.routeBasePath,
    docPath: project.docPath,
    sidebarPath: project.sidebarPath,
    sidebarCreated: createdSidebar,
    cleaned: clean,
  };
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(
      process.env.GITHUB_OUTPUT,
      `project_key=${project.key}\nproject_title=${project.title}\n`,
    );
  }
  console.log(JSON.stringify(summary, null, 2));
}

try {
  main();
} catch (error) {
  console.error(`sync-source-docs: ${error.message}`);
  process.exit(1);
}
