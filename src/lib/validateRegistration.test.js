import { describe, expect, it } from 'vitest';
import {
  EMPTY_VALUES,
  MESSAGES,
  firstInvalidField,
  validateField,
  validateRegistration,
} from './validateRegistration.js';

const VALID = {
  fullName: 'Test Learner',
  email: 'learner@example.invalid',
  learningGoal: 'Organise files and email faster',
  consent: true,
};

describe('validateField', () => {
  it('trims the name and enforces 2 to 80 characters', () => {
    expect(validateField('fullName', '   ')).toBe(MESSAGES.fullNameRequired);
    expect(validateField('fullName', ' A ')).toBe(MESSAGES.fullNameLength);
    expect(validateField('fullName', ' Al ')).toBe('');
    expect(validateField('fullName', 'a'.repeat(80))).toBe('');
    expect(validateField('fullName', 'a'.repeat(81))).toBe(MESSAGES.fullNameLength);
  });

  it.each([
    ['learner@example.invalid', ''],
    ['first.last+tag@sub.example.co', ''],
    ['', MESSAGES.emailRequired],
    ['learner@', MESSAGES.emailInvalid],
    ['learner@example', MESSAGES.emailInvalid],
    ['learner@@example.com', MESSAGES.emailInvalid],
    ['learner example@test.com', MESSAGES.emailInvalid],
    ['learner@example.c', MESSAGES.emailInvalid],
    ['@example.com', MESSAGES.emailInvalid],
  ])('email %j -> %j', (value, expected) => {
    expect(validateField('email', value)).toBe(expected);
  });

  it('trims the learning goal and enforces 5 to 200 characters', () => {
    expect(validateField('learningGoal', '')).toBe(MESSAGES.learningGoalRequired);
    expect(validateField('learningGoal', ' Docs ')).toBe(MESSAGES.learningGoalLength);
    expect(validateField('learningGoal', 'Email')).toBe('');
    expect(validateField('learningGoal', 'g'.repeat(200))).toBe('');
    expect(validateField('learningGoal', 'g'.repeat(201))).toBe(MESSAGES.learningGoalLength);
  });

  it('requires consent to be exactly true', () => {
    expect(validateField('consent', false)).toBe(MESSAGES.consentRequired);
    expect(validateField('consent', 'true')).toBe(MESSAGES.consentRequired);
    expect(validateField('consent', true)).toBe('');
  });
});

describe('validateRegistration', () => {
  it('reports every empty field in form order', () => {
    const errors = validateRegistration(EMPTY_VALUES);
    expect(Object.keys(errors)).toEqual(['fullName', 'email', 'learningGoal', 'consent']);
    expect(firstInvalidField(errors)).toBe('fullName');
  });

  it('returns no errors for valid test values', () => {
    expect(validateRegistration(VALID)).toEqual({});
    expect(firstInvalidField({})).toBeNull();
  });

  it('points focus at the first failing field', () => {
    const errors = validateRegistration({ ...VALID, email: 'bad', consent: false });
    expect(firstInvalidField(errors)).toBe('email');
  });
});
