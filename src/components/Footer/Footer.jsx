import './Footer.css';

/** Page footer with the copyright line. */
export default function Footer({ year = 2026, name = 'Divya Learning Studio' }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <p className="site-footer__text">
          © {year} {name}
        </p>
      </div>
    </footer>
  );
}
