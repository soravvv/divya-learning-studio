import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';

function mockMatchMedia() {
  const listeners = new Set();
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    addEventListener: (_type, fn) => listeners.add(fn),
    removeEventListener: (_type, fn) => listeners.delete(fn),
  }));
  return (matches) => listeners.forEach((fn) => fn({ matches }));
}

describe('App page structure', () => {
  beforeEach(() => {
    mockMatchMedia();
  });

  it('uses semantic landmarks with one h1', () => {
    render(<App />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toHaveTextContent('© 2026 Divya Learning Studio');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Build your digital confidence.',
    );
    expect(screen.getByRole('region', { name: 'Build your digital confidence.' })).toHaveAttribute(
      'id',
      'workshop',
    );
    expect(screen.getByRole('region', { name: 'Register for the workshop' })).toHaveAttribute(
      'id',
      'register',
    );
  });

  it('points every in-page link at an element that exists', () => {
    const { container } = render(<App />);
    const anchors = [...container.querySelectorAll('a[href^="#"]')];
    expect(anchors.length).toBeGreaterThanOrEqual(5);
    anchors.forEach((a) => {
      expect(document.getElementById(a.getAttribute('href').slice(1))).not.toBeNull();
    });
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Workshop' })).toHaveAttribute('href', '#workshop');
    expect(within(nav).getByRole('link', { name: 'Register' })).toHaveAttribute('href', '#register');
    expect(screen.getByRole('link', { name: 'Reserve a seat' })).toHaveAttribute('href', '#register');
  });

  it('uses the supplied WebP assets with an accessible logo link and illustration alt text', () => {
    render(<App />);
    const brand = screen.getByRole('link', { name: /Divya Learning Studio/ });
    expect(brand.querySelector('img')).toHaveAttribute('src', './assets/logo.webp');
    const illustration = screen.getByRole('img', { name: /laptop/ });
    expect(illustration).toHaveAttribute('src', './assets/workshop.webp');
    expect(illustration).toHaveAttribute('width', '1200');
    expect(illustration).toHaveAttribute('height', '800');
  });
});

describe('Header menu', () => {
  it('toggles with the Menu button, closes on a link and on Escape (returning focus)', async () => {
    const setDesktop = mockMatchMedia();
    const user = userEvent.setup();
    render(<App />);
    const toggle = screen.getByRole('button', { name: 'Menu' });
    const nav = screen.getByRole('navigation', { name: 'Main' });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', nav.id);

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(nav).toHaveClass('site-nav--open');

    await user.click(within(nav).getByRole('link', { name: 'Register' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    toggle.focus();
    await user.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await user.tab();
    expect(within(nav).getByRole('link', { name: 'Workshop' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();

    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    setDesktop(true);
    await vi.waitFor(() => expect(toggle).toHaveAttribute('aria-expanded', 'false'));
  });
});
