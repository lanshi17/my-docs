import React from 'react';
import clsx from 'clsx';
import {useCodeBlockContext} from '@docusaurus/theme-common/internal';
import Container from '@theme/CodeBlock/Container';
import Title from '@theme/CodeBlock/Title';
import Content from '@theme/CodeBlock/Content';
import Buttons from '@theme/CodeBlock/Buttons';
import styles from './styles.module.css';

const LANGUAGE_LABELS = {
  bash: 'Shell',
  sh: 'Shell',
  shell: 'Shell',
  zsh: 'Shell',
  console: 'Shell',
  json: 'JSON',
  jsonc: 'JSON',
  yaml: 'YAML',
  yml: 'YAML',
  toml: 'TOML',
  python: 'Python',
  py: 'Python',
  js: 'JavaScript',
  javascript: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  jsx: 'JSX',
  tsx: 'TSX',
  http: 'HTTP',
  text: 'Text',
  plaintext: 'Text',
  md: 'Markdown',
  markdown: 'Markdown',
  sql: 'SQL',
  go: 'Go',
  rust: 'Rust',
  java: 'Java',
  c: 'C',
  cpp: 'C++',
  xml: 'XML',
  html: 'HTML',
  css: 'CSS',
  diff: 'Diff',
  ini: 'INI',
  dockerfile: 'Dockerfile',
};

function getLanguageLabel(language) {
  if (!language) {
    return 'Code';
  }
  const normalized = language.toLowerCase();
  return LANGUAGE_LABELS[normalized] || normalized.toUpperCase();
}

export default function CodeBlockLayout({className}) {
  const {metadata} = useCodeBlockContext();
  const languageLabel = getLanguageLabel(metadata.language);
  const lineCount = metadata.code ? metadata.code.split('\n').length : 0;

  return (
    <Container as="div" className={clsx(className, metadata.className)}>
      <div className="codeBlockHeader">
        <span className="codeBlockHeader__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="codeBlockHeader__title">
          {metadata.title ? <Title>{metadata.title}</Title> : languageLabel}
        </span>
        {metadata.title ? (
          <span className="codeBlockHeader__language">{languageLabel}</span>
        ) : null}
        {lineCount > 0 ? (
          <span className="codeBlockHeader__meta">
            {lineCount} {lineCount === 1 ? 'line' : 'lines'}
          </span>
        ) : null}
        <Buttons className="codeBlockHeader__actions" />
      </div>
      <div className={styles.codeBlockContent}>
        <Content />
      </div>
    </Container>
  );
}
