const fs = require('fs');
const path = require('path');
const GithubSlugger = require('github-slugger');

const FRONT_MATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

function readFrontMatter(source) {
  const match = FRONT_MATTER_PATTERN.exec(source);
  if (!match) {
    return {frontMatter: {}, body: source};
  }
  const frontMatter = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (field) {
      frontMatter[field[1]] = field[2].trim().replace(/^['"]|['"]$/g, '');
    }
  }
  return {frontMatter, body: source.slice(match[0].length)};
}

function stripInlineMarkdown(text) {
  const codeSpans = [];
  let output = text.replace(/`{1,3}([^`]*)`{1,3}/g, (_, code) => {
    codeSpans.push(code);
    return `\u0000${codeSpans.length - 1}\u0000`;
  });
  output = output
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/(^|[^\w])_([^_]+)_(?=[^\w]|$)/g, '$1$2')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return output.replace(/\u0000(\d+)\u0000/g, (_, index) => codeSpans[index]);
}

function cleanBodyLine(line) {
  let cleaned = line.trim();
  if (!cleaned) {
    return '';
  }
  if (/^[-*_]{3,}$/.test(cleaned)) {
    return '';
  }
  if (/^\|?[\s:-]+\|[\s|:-]*$/.test(cleaned)) {
    return '';
  }
  cleaned = cleaned.replace(/^>\s?/, '');
  cleaned = cleaned.replace(/^#{4,6}\s+/, '');
  cleaned = cleaned.replace(/^[-*+]\s+/, '');
  cleaned = cleaned.replace(/^\d+\.\s+/, '');
  if (cleaned.includes('|')) {
    cleaned = cleaned
      .split('|')
      .map((cell) => cell.trim())
      .filter(Boolean)
      .join(' · ');
  }
  return stripInlineMarkdown(cleaned);
}

function parseDocument({source, project, routeBasePath, fileName, relativePath}) {
  const {frontMatter, body} = readFrontMatter(source);
  const slugger = new GithubSlugger();
  const sections = [];
  let currentSection = {id: '', heading: '', level: 0, text: ''};
  let pageTitle = '';
  let inCodeFence = false;
  let codeBuffer = [];

  const flushSection = () => {
    currentSection.text = currentSection.text.replace(/\s+/g, ' ').trim();
    if (currentSection.heading || currentSection.text) {
      sections.push(currentSection);
    }
    currentSection = {id: '', heading: '', level: 0, text: ''};
  };

  const lines = body.split(/\r?\n/);
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      if (inCodeFence) {
        const codeText = stripInlineMarkdown(codeBuffer.join(' '));
        if (codeText) {
          currentSection.text += ` ${codeText}`;
        }
        codeBuffer = [];
        inCodeFence = false;
      } else {
        inCodeFence = true;
      }
      continue;
    }

    if (inCodeFence) {
      codeBuffer.push(line);
      continue;
    }

    const heading = /^(#{1,6})\s+(.+?)\s*#*$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const headingText = stripInlineMarkdown(heading[2]);
      if (level === 1 && !pageTitle) {
        pageTitle = headingText;
        continue;
      }
      if (level <= 3) {
        flushSection();
        currentSection = {
          id: level >= 2 ? slugger.slug(headingText) : '',
          heading: headingText,
          level,
          text: '',
        };
        continue;
      }
      if (headingText) {
        currentSection.text += ` ${headingText}`;
      }
      continue;
    }

    const cleaned = cleanBodyLine(line);
    if (cleaned) {
      currentSection.text += ` ${cleaned}`;
    }
  }
  flushSection();

  if (!pageTitle) {
    pageTitle = frontMatter.title || path.basename(fileName, path.extname(fileName));
  }

  const normalizedRelativePath = (relativePath || fileName)
    .replace(/\\/g, '/')
    .replace(/^\/+/, '');
  const relativeWithoutExt = normalizedRelativePath.replace(/\.mdx?$/, '');
  const defaultSlug = relativeWithoutExt.replace(/(^|\/)index$/, '');
  const rawSlug = frontMatter.slug ?? defaultSlug;
  const normalizedBase = routeBasePath.replace(/\/+$/, '');
  const normalizedSlug = rawSlug.replace(/^\/+|\/+$/g, '');
  const href = `${normalizedBase}/${normalizedSlug}${normalizedSlug ? '/' : ''}`;

  return {
    project: project.key,
    projectTitle: project.title,
    title: pageTitle,
    href,
    sections,
  };
}

function listMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) {
    return [];
  }
  const files = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listMarkdownFiles(entryPath));
    } else if (/\.mdx?$/.test(entry.name)) {
      files.push(entryPath);
    }
  }
  return files.sort();
}

module.exports = function docSearchPlugin(context, options) {
  const projects = options.projects || [];
  return {
    name: 'doc-search',

    async loadContent() {
      const pages = [];
      for (const project of projects) {
        const docsDir = path.join(
          context.siteDir,
          project.path || path.join('projects', project.key, 'current'),
        );
        const routeBasePath = project.routeBasePath || `/projects/${project.key}`;
        for (const filePath of listMarkdownFiles(docsDir)) {
          const source = fs.readFileSync(filePath, 'utf8');
          const relativePath = path
            .relative(docsDir, filePath)
            .split(path.sep)
            .join('/');
          pages.push(
            parseDocument({
              source,
              project,
              routeBasePath,
              fileName: path.basename(filePath),
              relativePath,
            }),
          );
        }
      }
      return {pages};
    },

    async contentLoaded({content, actions}) {
      actions.setGlobalData(content);
    },
  };
};

module.exports.parseDocument = parseDocument;
module.exports.stripInlineMarkdown = stripInlineMarkdown;
module.exports.readFrontMatter = readFrontMatter;
