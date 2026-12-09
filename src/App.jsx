import Header from './components/Header/Header.jsx';
import Hero from './components/Hero/Hero.jsx';
import RegistrationForm from './components/RegistrationForm/RegistrationForm.jsx';
import Footer from './components/Footer/Footer.jsx';

const NAV_LINKS = [
  { href: '#workshop', label: 'Workshop' },
  { href: '#register', label: 'Register' },
];

const HERO_IMAGE = {
  src: './assets/workshop.webp',
  alt: 'Illustration of a laptop showing a task list and a rising bar chart',
  width: 1200,
  height: 800,
};

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <Header links={NAV_LINKS} />
      <main id="main" tabIndex={-1}>
        <Hero id="workshop" ctaHref="#register" image={HERO_IMAGE} />
        <RegistrationForm id="register" />
      </main>
      <Footer />
    </>
  );
}
