import React, {useEffect, useState} from 'react';
import {openSearch} from '@site/src/components/DocSearch/DocSearchDialog';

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

export default function DocSearchNavbarItem({mobile = false, onClick}) {
  const [shortcut, setShortcut] = useState('Ctrl K');

  useEffect(() => {
    const isMac =
      typeof navigator !== 'undefined' &&
      /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
    if (isMac) {
      setShortcut('⌘K');
    }
  }, []);

  const handleOpen = () => {
    if (mobile) {
      onClick?.();
    }
    openSearch();
  };

  if (mobile) {
    return (
      <li className="menu__list-item">
        <button
          type="button"
          className="menu__link navbar-sidebar__searchTrigger"
          onClick={handleOpen}
        >
          <SearchIcon />
          <span>Search documentation</span>
        </button>
      </li>
    );
  }

  return (
    <button
      type="button"
      className="navbar__searchButton"
      onClick={handleOpen}
      aria-label="Search documentation"
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K"
      title={`Search documentation (${shortcut})`}
    >
      <SearchIcon />
      <span className="navbar__searchLabel">Search</span>
      <kbd className="navbar__searchKbd">{shortcut}</kbd>
    </button>
  );
}
