const DEFAULT_DOCS_REPOSITORY = 'https://github.com/lanshi17/my-docs';

export function resolveRepositoryUrl(siteConfig, pathname) {
  const customFields = siteConfig?.customFields ?? {};
  const repositories = customFields.projectRepositories ?? {};
  const docsRepository = customFields.docsRepository ?? DEFAULT_DOCS_REPOSITORY;
  const match = /^\/projects\/([^/]+)(?:\/|$)/.exec(pathname ?? '');
  if (!match) {
    return docsRepository;
  }
  const project = decodeURIComponent(match[1]);
  return repositories[project] ?? `https://github.com/lanshi17/${project}`;
}
