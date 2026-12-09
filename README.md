# Divya Learning Studio – workshop registration landing page

A responsive single-page site for the "Build your digital confidence" workshop. It is built with React 18 and Vite 6 from the supplied starter, using semantic HTML5 and BEM CSS.

- **Live site:** https://divya-learning-studio-ivory.vercel.app/
- **Test log:** [TEST_LOG.csv](TEST_LOG.csv), with screenshots in the submission's `EVIDENCE/` folder

The registration form is a **local preview**. It validates in the browser and shows "Registration details validated. Thank you!" on the page.

- **Nothing is sent or kept:** there is no network request, no storage and no form action. The fields are cleared after a valid submit.
- **Enforced by the server too:** the deployed page's Content-Security-Policy blocks any connection or form submission.

## Setup

You need Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Then open the local URL Vite prints.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | ESLint (React, Hooks and jsx-a11y strict rules) plus stylelint (standard rules and a BEM class-name pattern) |
| `npm test` | Vitest and Testing Library: 29 tests for validation, form behaviour, menu and page structure |
| `npm run check` | Lint, then test, then build |

## Deployment

Vercel builds the site from this repository with `npm run build` and serves the `dist` folder (see `vercel.json`).

- **Headers:** `vercel.json` also sets a Content-Security-Policy, `nosniff`, a no-referrer policy and asset caching.
- **Paths:** `base: './'` in `vite.config.js` keeps asset URLs relative, so the build also works from a sub-path or on Netlify. For Netlify, use build command `npm run build` and publish directory `dist`.

## Component structure

```
src/
  main.jsx                    mounts <App /> in StrictMode, loads base styles
  App.jsx                     page composition: skip link, Header, main (Hero, RegistrationForm), Footer
  styles/base.css             design tokens, reset, shared blocks (container, button, skip-link)
  lib/
    validateRegistration.js   pure validation rules and messages (no DOM, no React)
    validateRegistration.test.js
  components/
    Header/        Header.jsx, Header.css            brand link + nav; "Menu" toggle below 1024px
    Hero/          Hero.jsx, Hero.css                eyebrow, h1, lead, meta, "Reserve a seat", illustration
    RegistrationForm/
                   RegistrationForm.jsx, .css         card, consent + terms disclosure, submit, status
                   FormField.jsx                      reusable labelled input with linked error
                   RegistrationForm.test.jsx
    Footer/        Footer.jsx, Footer.css            copyright line
  App.test.jsx                landmarks, links, assets, menu behaviour
public/assets/                supplied logo.webp and workshop.webp (used unchanged)
```

| Component | Props | Notes |
| --- | --- | --- |
| `Header` | `links` (`{ href, label }[]`) | Desktop (1024px and up) shows inline links. Below 1024px a native `<button>` toggles them, with `aria-expanded` and `aria-controls`. Choosing a link, pressing **Escape** or widening to desktop closes the menu; Escape returns focus to the button. |
| `Hero` | `id`, `ctaHref`, `image` | The `<section id="workshop">` is labelled by its h1. The headline breaks after "Build your" on phones and tablets and after "digital" on desktop, as in the designs. |
| `RegistrationForm` | `id` | The `<section id="register">` holds the form card. State, validation and focus handling live here, while the rules come from `lib/validateRegistration.js`. |
| `FormField` | `id`, `name`, `label`, `type`, `value`, `error`, `onChange`, `autoComplete`, `inputMode` | A reusable `<label>` + `<input>` pair. Its error message is linked with `aria-describedby`, and the input gets `aria-invalid` when it fails. |
| `Footer` | `year`, `name` | Copyright line |

### BEM blocks

`site-header`, `brand`, `menu-toggle`, `site-nav`, `hero`, `button` (`--block`), `register`, `registration-form`, `form-field` (`--invalid`), `consent` (`--invalid`), `site-footer`, `container`, `skip-link`. Stylelint enforces the `block__element--modifier` pattern.

## Behaviour

### Navigation

| Link | Goes to |
| --- | --- |
| Workshop | `#workshop` |
| Register | `#register` |
| Reserve a seat | `#register` |
| Logo | `#workshop` |

A skip link leads to `<main>`. Smooth scrolling is turned off when the reduced-motion preference is set.

### Validation

Fields are checked on submit, then again as each one is edited.

| Field | Rule | Message |
| --- | --- | --- |
| Full name | Trimmed, 2–80 characters | "Enter your full name." / "Full name must be 2 to 80 characters." |
| Email address | One `@`, no spaces, a domain with a dot and a 2+ letter ending | "Enter your email address." / "Enter a valid email address, for example name@example.com." |
| Learning goal | Trimmed, 5–200 characters | "Enter your learning goal." / "Learning goal must be 5 to 200 characters." |
| Consent | Must be ticked | "Agree to the registration terms to continue." |

- **On errors:** each message appears under its field, and focus moves to the first invalid field.
- **Terms:** an info button next to the consent label (24px target, `aria-expanded`) shows the terms text: "Details are used only to display a local registration confirmation; no data is transmitted or retained." The checkbox is also described by that text.
- **On a valid submit:** a `role="status"` message confirms it, and all fields are cleared.

## Layout

The layout is mobile-first. The breakpoints and numbers below come from CONTENT_AND_DESIGN.txt and from measuring the reference PNGs.

| Width | Layout |
| --- | --- |
| < 768px | 24px margins, Menu button, stacked hero; the image sits below the button (y418) at full width, capped at 600px; the card is 20px below the image; the second headline line is 30px below 480px wide |
| 768–1023px | 48px margins, same stacked layout with 36px headline lines |
| ≥ 1024px | Inline navigation; two-column hero with the illustration at 45% of the column (3:2); the card starts at y510; 44px headline and 19px lead |
| 1440px | The 1200px max width gives 120px margins |

**Shared measurements at every width:**
- Header logo 36px at y22, with the divider at y80.
- Card 500px minimum height, 24px padding and 12px radius.
- Fields 42px tall on an 86px rhythm, a 48px submit button, and the footer 30px below the card.

When errors or the terms text appear, the card grows instead of clipping.

### Measured fidelity

I measured 9 key boxes at each width against the reference PNGs in Chrome and Firefox: logo, CTA, illustration, card, three inputs, checkbox and submit.

- **Boxes:** the largest difference was **0.6px**.
- **Text lines:** within 1–2px. The references use DejaVu Sans, while this machine falls back to Arial, so some glyphs are 1px taller or shorter. Text widths are narrower in Arial, but the lines break in the same places.

## Accessibility notes

- **Landmarks and headings:** `header`, `nav aria-label="Main"`, `main`, two labelled `section`s and `footer`. There is one `h1`, and the form is labelled by its `h2`.
- **Logo:** the brand link's accessible name is "Divya Learning Studio, go to the workshop". The logo image itself has `alt=""` because the name is visible next to it.
- **Illustration:** "Illustration of a laptop showing a task list and a rising bar chart".
- **Focus:** a visible 3px focus ring on every interactive element.
- **Contrast:** text, muted text, white on primary and the error colour on white all meet WCAG AA.
- **Small screens:** form inputs use 16px text so iOS doesn't zoom in when a field is focused.

## Browser testing

All results are in [TEST_LOG.csv](TEST_LOG.csv) and were run against the live URL on 9 December 2026 (macOS 27.2).

| Browser | How it was run | Result |
| --- | --- | --- |
| Google Chrome 158.0.8127.108 | The installed Chrome, driven by Playwright 1.65.2 | Rows 1–4 and 9–15 PASS |
| Firefox 159.0 | Playwright's Firefox build | Rows 9–13 and 15–19 PASS |
| Safari 27.2 | **NOT_TESTED** at 375/768/1024/1440 (see below) | – |

- **Viewports:** every Chrome and Firefox check ran at all four widths.
- **Screenshots:** the `EVIDENCE/` folder in the Drive submission has one per width and per form state, plus the raw JSON results.

### Why Safari is NOT_TESTED

Safari needs "Allow remote automation" turned on before it can be resized and operated, and that setting was not enabled on the test machine.

- **What was checked instead:** the live URL was opened once in real Safari 27.2 at a 1304px-wide window. It rendered the desktop layout correctly with both images loaded. This is recorded as a supplementary, read-only screenshot, not as a pass.
- **Firefox is separate:** Firefox results are additional coverage and are never reported as Safari results.
