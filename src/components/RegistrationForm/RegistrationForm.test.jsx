import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RegistrationForm, { CONFIRMATION_MESSAGE, TERMS_TEXT } from './RegistrationForm.jsx';
import { MESSAGES } from '../../lib/validateRegistration.js';

const fields = () => ({
  name: screen.getByLabelText('Full name'),
  email: screen.getByLabelText('Email address'),
  goal: screen.getByLabelText('Learning goal'),
  consent: screen.getByRole('checkbox', { name: 'I agree to the registration terms.' }),
  submit: screen.getByRole('button', { name: 'Submit registration' }),
  status: screen.getByRole('status'),
});

const describedText = (element) =>
  (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent)
    .join(' | ');

async function fillValid(user, f) {
  await user.type(f.name, 'Test Learner');
  await user.type(f.email, 'learner@example.invalid');
  await user.type(f.goal, 'Organise files and email faster');
  await user.click(f.consent);
}

describe('RegistrationForm', () => {
  const network = { fetch: vi.fn(), sendBeacon: vi.fn(), xhrOpen: vi.fn() };

  beforeEach(() => {
    vi.stubGlobal('fetch', network.fetch);
    navigator.sendBeacon = network.sendBeacon;
    vi.spyOn(XMLHttpRequest.prototype, 'open').mockImplementation(network.xhrOpen);
    vi.spyOn(Storage.prototype, 'setItem');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    Object.values(network).forEach((fn) => fn.mockReset());
  });

  it('labels every control and states that all fields are required', () => {
    render(<RegistrationForm id="register" />);
    const form = screen.getByRole('form', { name: 'Register for the workshop' });
    expect(within(form).getByText('All fields are required.')).toBeInTheDocument();
    const f = fields();
    [f.name, f.email, f.goal, f.consent].forEach((el) => expect(el).toBeRequired());
    expect(f.email).toHaveAttribute('type', 'email');
  });

  it('shows every error, links them to inputs and focuses the first on an empty submit', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm id="register" />);
    const f = fields();

    await user.click(f.submit);

    expect(f.name).toHaveFocus();
    expect(f.name).toHaveAttribute('aria-invalid', 'true');
    expect(describedText(f.name)).toBe(MESSAGES.fullNameRequired);
    expect(describedText(f.email)).toBe(MESSAGES.emailRequired);
    expect(describedText(f.goal)).toBe(MESSAGES.learningGoalRequired);
    expect(describedText(f.consent)).toContain(MESSAGES.consentRequired);
    expect(f.status).toBeEmptyDOMElement();
  });

  it('rejects an invalid email and focuses it', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm id="register" />);
    const f = fields();
    await fillValid(user, f);
    await user.clear(f.email);
    await user.type(f.email, 'learner@invalid');

    await user.click(f.submit);

    expect(f.email).toHaveFocus();
    expect(describedText(f.email)).toBe(MESSAGES.emailInvalid);
    expect(f.name).toHaveAttribute('aria-invalid', 'false');
    expect(f.status).toBeEmptyDOMElement();
  });

  it('rejects an unchecked consent box and focuses it', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm id="register" />);
    const f = fields();
    await fillValid(user, f);
    await user.click(f.consent);

    await user.click(f.submit);

    expect(f.consent).toHaveFocus();
    expect(f.consent).toHaveAttribute('aria-invalid', 'true');
    expect(describedText(f.consent)).toContain(MESSAGES.consentRequired);
    expect(f.status).toBeEmptyDOMElement();
  });

  it('enforces the name and learning-goal lengths after trimming', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm id="register" />);
    const f = fields();
    await fillValid(user, f);
    await user.clear(f.name);
    await user.type(f.name, '  A  ');
    await user.clear(f.goal);
    await user.type(f.goal, ' Docs ');

    await user.click(f.submit);

    expect(f.name).toHaveFocus();
    expect(describedText(f.name)).toBe(MESSAGES.fullNameLength);
    expect(describedText(f.goal)).toBe(MESSAGES.learningGoalLength);
  });

  it('clears an error as soon as the field is corrected', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm id="register" />);
    const f = fields();
    await user.click(f.submit);
    await user.type(f.name, 'Test Learner');

    expect(f.name).toHaveAttribute('aria-invalid', 'false');
    expect(f.name).not.toHaveAttribute('aria-describedby');
    expect(f.email).toHaveAttribute('aria-invalid', 'true');
  });

  it('confirms valid test values locally, clears the fields and makes no network or storage call', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm id="register" />);
    const f = fields();
    await fillValid(user, f);

    await user.click(f.submit);

    expect(f.status).toHaveTextContent(CONFIRMATION_MESSAGE);
    expect(f.name).toHaveValue('');
    expect(f.email).toHaveValue('');
    expect(f.goal).toHaveValue('');
    expect(f.consent).not.toBeChecked();
    expect(network.fetch).not.toHaveBeenCalled();
    expect(network.sendBeacon).not.toHaveBeenCalled();
    expect(network.xhrOpen).not.toHaveBeenCalled();
    expect(Storage.prototype.setItem).not.toHaveBeenCalled();
  });

  it('hides an earlier confirmation once the person edits again', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm id="register" />);
    const f = fields();
    await fillValid(user, f);
    await user.click(f.submit);
    await user.type(f.name, 'B');

    expect(f.status).toBeEmptyDOMElement();
  });

  it('discloses the terms with a keyboard-operable button', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm id="register" />);
    const toggle = screen.getByRole('button', { name: 'Registration terms' });
    const terms = screen.getByText(TERMS_TEXT);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(terms).not.toBeVisible();
    expect(describedText(fields().consent)).toContain(TERMS_TEXT);

    toggle.focus();
    await user.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(terms).toBeVisible();

    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders typed text as text, never as HTML', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm id="register" />);
    const f = fields();
    await user.type(f.name, '<img src=x onerror=alert(1)>');
    await user.click(f.submit);
    expect(document.querySelector('img')).toBeNull();
  });
});
