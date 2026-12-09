/**
 * Client-side rules for the workshop registration form.
 *
 * Pure functions with no DOM or React, so the rules can be unit-tested on their
 * own and reused by any form component. Nothing here stores or sends data.
 */

export const FIELD_ORDER = ['fullName', 'email', 'learningGoal', 'consent'];

export const LIMITS = {
  nameMin: 2,
  nameMax: 80,
  goalMin: 5,
  goalMax: 200,
};

// Practical email syntax check: one "@", no spaces, and a dot in the domain with
// a two-letter-or-longer ending. Stricter than type="email" alone, which accepts
// "name@host" without a top-level domain.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

export const MESSAGES = {
  fullNameRequired: 'Enter your full name.',
  fullNameLength: `Full name must be ${LIMITS.nameMin} to ${LIMITS.nameMax} characters.`,
  emailRequired: 'Enter your email address.',
  emailInvalid: 'Enter a valid email address, for example name@example.com.',
  learningGoalRequired: 'Enter your learning goal.',
  learningGoalLength: `Learning goal must be ${LIMITS.goalMin} to ${LIMITS.goalMax} characters.`,
  consentRequired: 'Agree to the registration terms to continue.',
};

export const EMPTY_VALUES = Object.freeze({
  fullName: '',
  email: '',
  learningGoal: '',
  consent: false,
});

/** Returns the error message for one field, or an empty string when it is valid. */
export function validateField(name, value) {
  switch (name) {
    case 'fullName': {
      const text = String(value ?? '').trim();
      if (!text) return MESSAGES.fullNameRequired;
      if (text.length < LIMITS.nameMin || text.length > LIMITS.nameMax) {
        return MESSAGES.fullNameLength;
      }
      return '';
    }
    case 'email': {
      const text = String(value ?? '').trim();
      if (!text) return MESSAGES.emailRequired;
      return EMAIL_PATTERN.test(text) ? '' : MESSAGES.emailInvalid;
    }
    case 'learningGoal': {
      const text = String(value ?? '').trim();
      if (!text) return MESSAGES.learningGoalRequired;
      if (text.length < LIMITS.goalMin || text.length > LIMITS.goalMax) {
        return MESSAGES.learningGoalLength;
      }
      return '';
    }
    case 'consent':
      return value === true ? '' : MESSAGES.consentRequired;
    default:
      return '';
  }
}

/** Validates every field. Returns an object holding only the fields that failed. */
export function validateRegistration(values) {
  return FIELD_ORDER.reduce((errors, name) => {
    const message = validateField(name, values[name]);
    return message ? { ...errors, [name]: message } : errors;
  }, {});
}

/** The first invalid field in visual order, used to move keyboard focus. */
export function firstInvalidField(errors) {
  return FIELD_ORDER.find((name) => errors[name]) ?? null;
}
