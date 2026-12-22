const fs = require('node:fs');
const path = require('node:path');

const ACCENTS = new Set(['indigo', 'pink', 'sky', 'sunny']);
const KEY_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

function normalizeRouteBasePath(routeBasePath, key) {
  const raw = routeBasePath || `/projects/${key}`;
  const withLeadingSlash = raw.startsWith('/') ? raw : `/${raw}`;
  const trimmed = withLeadingSlash.replace(/\/+$/, '');
  return trimmed || `/projects/${key}`;
}

function normalizeRelativePath(value, fallback) {
  const raw = value || fallback;
  return raw.replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
}

function normalizeLinks(links) {
  if (!Array.isArray(links)) {
    return [];
  }
  return links
    .filter(
      (link) =>
        link &&
        typeof link.label === 'string' &&
        (typeof link.to === 'string' || typeof link.href === 'string'),
    )
    .map((link) =>
      typeof link.to === 'string'
        ? {label: link.label, to: link.to}
        : {label: link.label, href: link.href},
    );
}

function normalizeProject(raw, expectedKey, siteDir) {
  if (!raw || typeof raw !== 'object') {
    throw new Error(`Invalid project metadata in ${siteDir}`);
  }
  const key = raw.key || expectedKey;
  if (!key || !KEY_PATTERN.test(key)) {
    throw new Error(`Invalid project key "${key}" (expected lowercase letters, digits, hyphens)`);
  }
  if (expectedKey && key !== expectedKey) {
    throw new Error(
      `Project key "${key}" does not match directory "${expectedKey}" in ${siteDir}`,
    );
  }
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : key;
  const description =
    typeof raw.description === 'string' && raw.description.trim()
      ? raw.description.trim()
      : `Documentation for ${title}.`;
  const mark =
    typeof raw.mark === 'string' && raw.mark.trim()
      ? raw.mark.trim().slice(0, 2)
      : title.trim().charAt(0).toUpperCase();
  const accent = ACCENTS.has(raw.accent) ? raw.accent : 'indigo';
  const order = Number.isFinite(raw.order) ? raw.order : 100;
  const repo = typeof raw.repo === 'string' ? raw.repo.trim() : '';

  return {
    key,
    title,
    description,
    mark,
    accent,
    order,
    repo,
    routeBasePath: normalizeRouteBasePath(raw.routeBasePath, key),
    docPath: normalizeRelativePath(raw.docPath, `projects/${key}/current`),
    sidebarPath: normalizeRelativePath(raw.sidebarPath, `sidebars/${key}.js`),
    links: normalizeLinks(raw.links),
    footerLinks: normalizeLinks(raw.footerLinks),
  };
}

function readProjectFile(siteDir, projectDirName) {
  const filePath = path.join(siteDir, 'projects', projectDirName, 'project.json');
  if (!fs.existsSync(filePath)) {
    return null;
  }
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    throw new Error(`Failed to parse ${filePath}: ${error.message}`);
  }
  return normalizeProject(raw, projectDirName, filePath);
}

function loadRegisteredProjects(siteDir = path.resolve(__dirname, '..')) {
  const projectsDir = path.join(siteDir, 'projects');
  if (!fs.existsSync(projectsDir)) {
    return [];
  }
  const projects = [];
  for (const entry of fs.readdirSync(projectsDir, {withFileTypes: true})) {
    if (!entry.isDirectory()) {
      continue;
    }
    const project = readProjectFile(siteDir, entry.name);
    if (project) {
      projects.push(project);
    }
  }
  return projects.sort((a, b) => a.order - b.order || a.key.localeCompare(b.key));
}

function loadProject(siteDir, key) {
  const project = readProjectFile(siteDir, key);
  if (!project) {
    throw new Error(`No project.json found under projects/${key}`);
  }
  return project;
}

module.exports = {
  KEY_PATTERN,
  loadProject,
  loadRegisteredProjects,
  normalizeProject,
  normalizeRouteBasePath,
};
