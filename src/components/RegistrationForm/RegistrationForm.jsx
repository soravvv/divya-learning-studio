import { useId, useRef, useState } from 'react';
import FormField from './FormField.jsx';
import {
  EMPTY_VALUES,
  firstInvalidField,
  validateField,
  validateRegistration,
} from '../../lib/validateRegistration.js';
import './RegistrationForm.css';

export const CONFIRMATION_MESSAGE = 'Registration details validated. Thank you!';
export const TERMS_TEXT =
  'Details are used only to display a local registration confirmation; no data is transmitted or retained.';

/**
 * Workshop registration card with client-side validation.
 *
 * - Errors appear under each field, linked with aria-describedby, after the
 *   first submit attempt; they update as the person corrects a field.
 * - On an invalid submit, focus moves to the first invalid field.
 * - On a valid submit, a role="status" confirmation is shown and the fields
 *   are cleared. Nothing is sent over the network or stored.
 *
 * @param {{ id: string }} props
 */
export default function RegistrationForm({ id }) {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [termsOpen, setTermsOpen] = useState(false);

  const uid = useId();
  const fieldId = (name) => `${uid}-${name}`;
  const fullNameRef = useRef(null);
  const emailRef = useRef(null);
  const learningGoalRef = useRef(null);
  const consentRef = useRef(null);

  const updateValue = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setConfirmation('');
    if (attempted) {
      setErrors((current) => {
        const message = validateField(name, value);
        const next = { ...current };
        if (message) next[name] = message;
        else delete next[name];
        return next;
      });
    }
  };

  const onTextChange = (event) => updateValue(event.target.name, event.target.value);

  const onSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);

    const firstInvalid = firstInvalidField(nextErrors);
    if (firstInvalid) {
      setAttempted(true);
      setConfirmation('');
      const fieldRefs = {
        fullName: fullNameRef,
        email: emailRef,
        learningGoal: learningGoalRef,
        consent: consentRef,
      };
      fieldRefs[firstInvalid].current?.focus();
      return;
    }

    // Valid: confirm locally and clear the fields, so no personal details remain.
    setValues(EMPTY_VALUES);
    setAttempted(false);
    setConfirmation(CONFIRMATION_MESSAGE);
  };

  const consentErrorId = `${fieldId('consent')}-error`;
  const termsId = `${uid}-terms`;
  const titleId = `${id}-title`;

  return (
    <section className="register" id={id} aria-labelledby={titleId}>
      <div className="container">
        <form className="registration-form" noValidate onSubmit={onSubmit} aria-labelledby={titleId}>
          <h2 className="registration-form__title" id={titleId}>
            Register for the workshop
          </h2>
          <p className="registration-form__intro">All fields are required.</p>

          <FormField
            ref={fullNameRef}
            id={fieldId('fullName')}
            name="fullName"
            label="Full name"
            value={values.fullName}
            error={errors.fullName}
            onChange={onTextChange}
            autoComplete="name"
          />
          <FormField
            ref={emailRef}
            id={fieldId('email')}
            name="email"
            label="Email address"
            type="email"
            value={values.email}
            error={errors.email}
            onChange={onTextChange}
            autoComplete="email"
            inputMode="email"
          />
          <FormField
            ref={learningGoalRef}
            id={fieldId('learningGoal')}
            name="learningGoal"
            label="Learning goal"
            value={values.learningGoal}
            error={errors.learningGoal}
            onChange={onTextChange}
            autoComplete="off"
          />

          <div className={`consent${errors.consent ? ' consent--invalid' : ''}`}>
            <div className="consent__row">
              <input
                ref={consentRef}
                className="consent__checkbox"
                id={fieldId('consent')}
                name="consent"
                type="checkbox"
                checked={values.consent}
                onChange={(event) => updateValue('consent', event.target.checked)}
                required
                aria-invalid={errors.consent ? 'true' : 'false'}
                aria-describedby={[termsId, errors.consent ? consentErrorId : '']
                  .filter(Boolean)
                  .join(' ')}
              />
              <label className="consent__label" htmlFor={fieldId('consent')}>
                I agree to the registration terms.
              </label>
              <button
                className="consent__terms-toggle"
                type="button"
                aria-expanded={termsOpen}
                aria-controls={termsId}
                aria-label="Registration terms"
                title={termsOpen ? 'Hide registration terms' : 'Show registration terms'}
                onClick={() => setTermsOpen((open) => !open)}
              >
                <span className="consent__terms-icon" aria-hidden="true">
                  i
                </span>
              </button>
            </div>
            <p className="consent__terms" id={termsId} hidden={!termsOpen}>
              {TERMS_TEXT}
            </p>
            {errors.consent ? (
              <p className="consent__error" id={consentErrorId}>
                {errors.consent}
              </p>
            ) : null}
          </div>

          <button className="registration-form__submit button button--block" type="submit">
            Submit registration
          </button>

          <p className="registration-form__status" role="status">
            {confirmation}
          </p>
        </form>
      </div>
    </section>
  );
}
