import React from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {resolveRepositoryUrl} from '@site/src/utils/projectRepositories';

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function QQIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.395 15.035a40 40 0 0 0-.803-2.264l-1.079-2.695c.001-.032.014-.562.014-.836C19.526 4.632 17.351 0 12 0S4.474 4.632 4.474 9.241c0 .274.013.804.014.836l-1.08 2.695a39 39 0 0 0-.802 2.264c-1.021 3.283-.69 4.643-.438 4.673.54.065 2.103-2.472 2.103-2.472 0 1.469.756 3.387 2.394 4.771-.612.188-1.363.479-1.845.835-.434.32-.379.646-.301.778.343.578 5.883.369 7.482.189 1.6.18 7.14.389 7.483-.189.078-.132.132-.458-.301-.778-.483-.356-1.233-.646-1.846-.836 1.637-1.384 2.393-3.302 2.393-4.771 0 0 1.563 2.537 2.103 2.472.251-.03.581-1.39-.438-4.673" />
    </svg>
  );
}

function GmailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
    </svg>
  );
}

function BlogIcon() {
  return (
    <img
      className="footer__brandIcon"
      src="/img/social/blog.png"
      alt=""
      width="16"
      height="16"
    />
  );
}

function LinxiIcon() {
  return (
    <img
      className="footer__brandIcon"
      src="/img/social/linxi-chat.png"
      alt=""
      width="16"
      height="16"
    />
  );
}

const socialLinks = [
  {
    label: 'GitHub',
    href: 'https://github.com/lanshi17',
    icon: <GitHubIcon />,
    brand: 'github',
  },
  {
    label: 'Blog',
    href: 'https://blog.lanshi.dev',
    icon: <BlogIcon />,
    brand: 'blog',
  },
  {
    label: 'Linxi Chat',
    href: 'https://linxi.chat',
    icon: <LinxiIcon />,
    brand: 'linxi',
  },
  {
    label: 'QQ',
    href: 'https://qm.qq.com/cgi-bin/qm/qr?k=m-DCa3XDFl_azAXlKVtO6-UhKnrA_qZE',
    icon: <QQIcon />,
    brand: 'qq',
  },
  {
    label: 'Email',
    href: 'mailto:yzs20030317@gmail.com',
    icon: <GmailIcon />,
    brand: 'email',
  },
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
              <img src="/img/mark.png" alt="" width="28" height="28" />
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
                <li>
                  <Link className="footer__link-item" to="/projects/notification-hub/">
                    Notification Hub overview
                  </Link>
                </li>
                <li>
                  <Link className="footer__link-item" to="/projects/notification-hub/usage/">
                    Notification Hub 使用指南
                  </Link>
                </li>
                <li>
                  <Link className="footer__link-item" to="/projects/automatedpubmed/">
                    AutomatedPubMed overview
                  </Link>
                </li>
                <li>
                  <Link className="footer__link-item" to="/projects/automatedpubmed/usage/">
                    AutomatedPubMed 使用指南
                  </Link>
                </li>
                <li>
                  <Link className="footer__link-item" to="/projects/lit-acquisition/">
                    lit-acquisition overview
                  </Link>
                </li>
                <li>
                  <Link className="footer__link-item" to="/projects/lit-acquisition/usage/">
                    lit-acquisition usage guide
                  </Link>
                </li>
                <li>
                  <Link
                    className="footer__link-item"
                    href="https://pypi.org/project/lit-acquisition/"
                  >
                    lit-acquisition on PyPI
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
                      className={`footer__social footer__social--${link.brand}`}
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
