import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';

const OPEN_EVENT = 'docsearch:open';

function SearchIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4 4" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function splitHighlight(text, tokens) {
  if (!tokens.length) {
    return text;
  }
  const pattern = new RegExp(
    `(${tokens
      .slice()
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join('|')})`,
    'gi',
  );
  return text.split(pattern).map((part, index) =>
    tokens.some((token) => token.toLowerCase() === part.toLowerCase()) ? (
      <mark key={index} className="searchResult__mark">
        {part}
      </mark>
    ) : (
      <React.Fragment key={index}>{part}</React.Fragment>
    ),
  );
}

function uniqueTokens(query) {
  return Array.from(
    new Set(
      query
        .toLowerCase()
        .split(/\s+/)
        .map((token) => token.trim())
        .filter(Boolean),
    ),
  );
}

function buildSnippet(text, tokens) {
  const lowerText = text.toLowerCase();
  let matchIndex = -1;
  for (const token of tokens) {
    const index = lowerText.indexOf(token);
    if (index !== -1 && (matchIndex === -1 || index < matchIndex)) {
      matchIndex = index;
    }
  }
  if (matchIndex === -1) {
    return text.length > 120 ? `${text.slice(0, 120).trim()}…` : text;
  }
  const start = Math.max(0, matchIndex - 36);
  const end = Math.min(text.length, matchIndex + 100);
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${
    end < text.length ? '…' : ''
  }`;
}

function searchPages(pages, rawQuery) {
  const query = rawQuery.trim().toLowerCase();
  const tokens = uniqueTokens(query);
  if (!tokens.length) {
    return [];
  }

  const results = [];
  for (const page of pages) {
    const pageTitleLower = page.title.toLowerCase();
    const pageTitleMatches = tokens.every(
      (token) =>
        pageTitleLower.includes(token) ||
        page.projectTitle.toLowerCase().includes(token),
    );

    for (const section of page.sections) {
      const headingLower = (section.heading || '').toLowerCase();
      const textLower = section.text.toLowerCase();
      const searchable = `${page.projectTitle} ${page.title} ${section.heading} ${section.text}`.toLowerCase();
      if (!tokens.every((token) => searchable.includes(token))) {
        continue;
      }

      let score = 0;
      if (pageTitleMatches) {
        score += 120;
      }
      if (query && headingLower.includes(query)) {
        score += 220;
      }
      if (query && pageTitleLower.includes(query)) {
        score += 180;
      }
      for (const token of tokens) {
        if (pageTitleLower.includes(token)) {
          score += 60;
        }
        if (headingLower.includes(token)) {
          score += 50;
        }
        if (textLower.includes(token)) {
          const occurrences = textLower.split(token).length - 1;
          score += Math.min(occurrences, 5) * 12;
        }
        if (searchable.includes(token)) {
          score += 5;
        }
      }

      results.push({
        key: `${page.href}#${section.id || 'intro'}`,
        href: section.id ? `${page.href}#${section.id}` : page.href,
        project: page.project,
        projectTitle: page.projectTitle,
        pageTitle: page.title,
        heading: section.heading,
        text: section.text,
        score,
      });
    }
  }

  results.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    if (a.projectTitle !== b.projectTitle) {
      return a.projectTitle.localeCompare(b.projectTitle);
    }
    return a.pageTitle.localeCompare(b.pageTitle);
  });
  return results;
}

function quickLinksFromPages(pages) {
  return pages.map((page) => ({
    key: page.href,
    href: page.href,
    project: page.project,
    projectTitle: page.projectTitle,
    pageTitle: page.title,
    heading: '',
    text: '',
    score: 0,
  }));
}

export function SearchDialog() {
  const data = usePluginData('doc-search');
  const pages = data?.pages ?? [];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const optionRefs = useRef([]);

  const tokens = useMemo(() => uniqueTokens(query), [query]);
  const quickLinks = useMemo(() => quickLinksFromPages(pages), [pages]);
  const hasQuery = query.trim().length > 0;
  const results = useMemo(() => {
    if (!hasQuery) {
      return quickLinks;
    }
    return searchPages(pages, query).slice(0, 10);
  }, [hasQuery, pages, query, quickLinks]);

  const closeDialog = useCallback(() => {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      setQuery('');
      setActiveIndex(-1);
      setOpen(true);
    };
    const handleKeydown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        handleOpen();
      }
    };
    window.addEventListener(OPEN_EVENT, handleOpen);
    window.addEventListener('keydown', handleKeydown);
    return () => {
      window.removeEventListener(OPEN_EVENT, handleOpen);
      window.removeEventListener('keydown', handleKeydown);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const dialog = dialogRef.current;
    if (!dialog) {
      return undefined;
    }
    if (!dialog.open) {
      dialog.showModal();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    setActiveIndex(query.trim() ? 0 : -1);
  }, [query, open]);

  useEffect(() => {
    const activeOption = optionRefs.current[activeIndex];
    if (activeOption) {
      activeOption.scrollIntoView({block: 'nearest'});
    }
  }, [activeIndex]);

  const handleInputKeydown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((current) =>
        results.length ? Math.min(current + 1, results.length - 1) : -1,
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, -1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex >= 0) {
        optionRefs.current[activeIndex]?.click();
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeDialog();
    }
  };

  if (!open) {
    return null;
  }

  const activeOptionId =
    activeIndex >= 0 ? `docsearch-option-${activeIndex}` : undefined;

  return (
    <dialog
      ref={dialogRef}
      id="docsearch-dialog"
      className="searchDialog"
      aria-labelledby="docsearch-title"
      onClose={closeDialog}
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          closeDialog();
        }
      }}
    >
      <h2 id="docsearch-title" className="sr-only">
        Search documentation
      </h2>
      <div className="searchDialog__header">
        <span className="searchDialog__icon">
          <SearchIcon />
        </span>
        <input
          ref={inputRef}
          className="searchDialog__input"
          type="search"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="docsearch-results"
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          aria-label="Search documentation"
          placeholder="Search docs, commands, endpoints"
          autoComplete="off"
          spellCheck="false"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleInputKeydown}
        />
        <button
          type="button"
          className="searchDialog__close"
          aria-label="Close search"
          onClick={closeDialog}
        >
          <CloseIcon />
        </button>
      </div>

      <div className="searchDialog__body">
        {!hasQuery && (
          <div className="searchDialog__groupLabel">All documentation</div>
        )}
        {results.length > 0 ? (
          <ul
            id="docsearch-results"
            className="searchDialog__list"
            role="listbox"
            aria-label="Search results"
          >
            {results.map((result, index) => (
              <li key={result.key} role="presentation">
                <Link
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  id={`docsearch-option-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={`searchResult${
                    index === activeIndex ? ' searchResult--active' : ''
                  }`}
                  to={result.href}
                  onClick={closeDialog}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                >
                  {(result.pageTitle !== result.projectTitle ||
                    result.heading) && (
                    <span className="searchResult__meta">
                      {result.pageTitle !== result.projectTitle && (
                        <span className="searchResult__project">
                          {result.projectTitle}
                        </span>
                      )}
                      {result.heading && (
                        <span className="searchResult__section">
                          {splitHighlight(result.heading, tokens)}
                        </span>
                      )}
                    </span>
                  )}
                  {!hasQuery ? (
                    <span className="searchResult__title">
                      {result.pageTitle}
                    </span>
                  ) : (
                    <>
                      <span className="searchResult__title">
                        {splitHighlight(result.pageTitle, tokens)}
                      </span>
                      {result.text && (
                        <span className="searchResult__snippet">
                          {splitHighlight(
                            buildSnippet(result.text, tokens),
                            tokens,
                          )}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="searchDialog__empty" role="status">
            <strong>No results for “{query.trim()}”</strong>
            <span>
              Try a project name, command, endpoint, or configuration key.
            </span>
          </div>
        )}
      </div>

      <div className="searchDialog__footer">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> to navigate
        </span>
        <span>
          <kbd>↵</kbd> to open
        </span>
        <span>
          <kbd>Esc</kbd> to close
        </span>
      </div>
    </dialog>
  );
}

export function openSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}
