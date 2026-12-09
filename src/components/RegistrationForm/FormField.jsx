import { forwardRef } from 'react';

/**
 * Labelled text input with an inline error linked through aria-describedby.
 * Reusable for any single-line field; the parent owns value and error state.
 */
const FormField = forwardRef(function FormField(
  { id, name, label, type = 'text', value, error, onChange, autoComplete, inputMode },
  ref,
) {
  const errorId = `${id}-error`;

  return (
    <div className={`form-field${error ? ' form-field--invalid' : ''}`}>
      <label className="form-field__label" htmlFor={id}>
        {label}
      </label>
      <input
        ref={ref}
        className="form-field__input"
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        inputMode={inputMode}
        required
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errorId : undefined}
      />
      {error ? (
        <p className="form-field__error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
});

export default FormField;
