import { useCallback, useEffect, useId, useRef, useState } from 'react';
import './Header.css';

const DESKTOP_QUERY = '(min-width: 64em)';

/**
 * Site header: brand link plus primary navigation.
 * Below 1024px the links collapse behind a "Menu" toggle button.
 *
 * @param {{ links: { href: string, label: string }[] }} props
 */
export default function Header({ links }) {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef(null);
  const navId = useId();

  const close = useCallback(({ returnFocus = false } = {}) => {
    setIsOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // Escape closes the open menu and returns focus to the toggle.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close({ returnFocus: true });
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, close]);

  // Widening to the desktop layout resets the mobile menu.
  useEffect(() => {
    const media = window.matchMedia?.(DESKTOP_QUERY);
    if (!media) return undefined;
    const onChange = (event) => {
      if (event.matches) setIsOpen(false);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return (
    <header className="site-header">
      <div className="site-header__inner container">
        <a className="brand" href="#workshop" aria-label="Divya Learning Studio, go to the workshop">
          <img
            className="brand__logo"
            src="./assets/logo.webp"
            alt=""
            width="36"
            height="36"
          />
          <span className="brand__name">Divya Learning Studio</span>
        </a>

        <button
          ref={toggleRef}
          className="menu-toggle"
          type="button"
          aria-expanded={isOpen}
          aria-controls={navId}
          onClick={() => setIsOpen((open) => !open)}
        >
          Menu
        </button>

        <nav
          id={navId}
          className={`site-nav${isOpen ? ' site-nav--open' : ''}`}
          aria-label="Main"
        >
          <ul className="site-nav__list">
            {links.map((link) => (
              <li className="site-nav__item" key={link.href}>
                <a className="site-nav__link" href={link.href} onClick={() => close()}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
