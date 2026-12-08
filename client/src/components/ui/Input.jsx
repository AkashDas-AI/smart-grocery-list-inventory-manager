import { useId } from 'react';
import { cn } from '../../utils/cn';

export function Input({
  label,
  hint,
  error,
  leftIcon = null,
  id,
  className = '',
  inputClassName = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('w-full space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-text-primary"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-muted"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            'block w-full rounded-md border bg-surface-card px-3 py-2 text-sm text-text-primary',
            'placeholder:text-text-muted transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:border-primary-600',
            'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60',
            leftIcon && 'pl-9',
            error
              ? 'border-red-500 focus-visible:ring-red-600 focus-visible:border-red-600'
              : 'border-border-strong',
            inputClassName
          )}
          {...props}
        />
      </div>
      {error && (
        <p id={errorId} className="text-xs font-medium text-danger-text" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={hintId} className="text-xs text-text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export default Input;
