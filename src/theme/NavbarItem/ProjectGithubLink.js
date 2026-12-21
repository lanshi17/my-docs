import React from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {resolveRepositoryUrl} from '@site/src/utils/projectRepositories';

export default function ProjectGithubLink({label = 'GitHub', mobile = false}) {
  const {pathname} = useLocation();
  const {siteConfig} = useDocusaurusContext();
  const href = resolveRepositoryUrl(siteConfig, pathname);
  return (
    <Link
      className={mobile ? 'menu__link' : 'navbar__item navbar__link'}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {label}
    </Link>
  );
}
