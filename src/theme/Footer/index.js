import React from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {resolveRepositoryUrl} from '@site/src/utils/projectRepositories';

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.93.58.1.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.1 11.1 0 0 1 2.89-.39c.98 0 1.96.13 2.89.39 2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5h16v11H9l-5 3v-14Z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19c.4-3.1 2.5-5 5.5-5s5.1 1.9 5.5 5" />
      <path d="M16 5.5a3 3 0 0 1 0 5.8M17 14.3c2 .6 3.2 2.2 3.5 4.7" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.8 6.5 8.2 6 8.2-6" />
    </svg>
  );
}

const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/lanshi17', icon: <GitHubIcon /> },
  { label: 'Blog', href: 'https://blog.lanshi.dev', icon: <GlobeIcon /> },
  { label: 'Linxi Chat', href: 'https://linxi.chat', icon: <ChatIcon /> },
  {
    label: 'QQ Group',
    href: 'https://qm.qq.com/cgi-bin/qm/qr?k=m-DCa3XDFl_azAXlKVtO6-UhKnrA_qZE',
    icon: <UsersIcon />,
  },
  { label: 'Email', href: 'mailto:yzs20030317@gmail.com', icon: <MailIcon /> },
];

export default function Footer() {
  const {pathname} = useLocation();
  const {siteConfig} = useDocusaurusContext();
  const repository = resolveRepositoryUrl(siteConfig, pathname);
  return (
    <footer className="footer">
      <div className="container footer__container">
        <div className="footer__top">
          <div className="footer__brand">
            <Link className="footer__brandLink" to="/">
              <img src="/img/mark.svg" alt="" width="28" height="28" />
              <span>lanshi.dev Docs</span>
            </Link>
            <p className="footer__tagline">
              Versioned guides and references for projects shipped under
              lanshi.dev.
            </p>
          </div>
          <div className="footer__columns">
            <div className="footer__col">
              <div className="footer__title">Documentation</div>
              <ul className="footer__items clean-list">
                <li>
                  <Link className="footer__link-item" to="/projects/evalkit/">
                    EvalKit overview
                  </Link>
                </li>
                <li>
                  <Link className="footer__link-item" to="/projects/evalkit/usage/">
                    EvalKit usage guide
                  </Link>
                </li>
                <li>
                  <Link
                    className="footer__link-item"
                    href="https://pypi.org/project/evalkit-core/"
                  >
                    EvalKit on PyPI
                  </Link>
                </li>
              </ul>
            </div>
            <div className="footer__col">
              <div className="footer__title">Repositories</div>
              <ul className="footer__items clean-list">
                <li>
                  <Link className="footer__link-item" href={repository}>
                    Current project
                  </Link>
                </li>
                <li>
                  <Link
                    className="footer__link-item"
                    href="https://github.com/lanshi17/my-docs"
                  >
                    docs.lanshi.dev source
                  </Link>
                </li>
                <li>
                  <Link
                    className="footer__link-item"
                    href="https://github.com/lanshi17"
                  >
                    GitHub profile
                  </Link>
                </li>
              </ul>
            </div>
            <div className="footer__col">
              <div className="footer__title">Connect</div>
              <ul className="footer__socials clean-list">
                {socialLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      className="footer__social"
                      href={link.href}
                      target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                      rel={
                        link.href.startsWith('mailto:')
                          ? undefined
                          : 'noopener noreferrer'
                      }
                      aria-label={link.label}
                      title={link.label}
                    >
                      {link.icon}
                      <span>{link.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="footer__bottom">
          <div className="footer__copyright">
            Copyright © {new Date().getFullYear()} lanshi.dev · Ruri Ichigyo
          </div>
          <div className="footer__meta">Built with Docusaurus</div>
        </div>
      </div>
    </footer>
  );
}
