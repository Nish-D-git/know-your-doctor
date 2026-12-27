import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & FieldProps>(
  ({ label, error, hint, id, className = '', ...props }, ref) => {
    const fieldId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return (
      <div className="w-full">
        <label htmlFor={fieldId} className="mb-1.5 block text-xs font-semibold tracking-wide text-navy-700">
          {label}
          {props.required && <span className="ml-0.5 text-teal-600">*</span>}
        </label>
        <input
          ref={ref}
          id={fieldId}
          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-navy-300 transition focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 disabled:bg-surface-muted disabled:text-navy-400 ${
            error ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200' : 'border-navy-200/80'
          } ${className}`}
          {...props}
        />
        {hint && !error && <p className="mt-1 text-xs text-navy-500">{hint}</p>}
        {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps
>(({ label, error, hint, id, className = '', ...props }, ref) => {
  const fieldId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <div className="w-full">
      <label htmlFor={fieldId} className="mb-1.5 block text-xs font-semibold tracking-wide text-navy-700">
        {label}
        {props.required && <span className="ml-0.5 text-teal-600">*</span>}
      </label>
      <textarea
        ref={ref}
        id={fieldId}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-navy-300 transition focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 disabled:bg-surface-muted ${
          error ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200' : 'border-navy-200/80'
        } ${className}`}
        {...props}
      />
      {hint && !error && <p className="mt-1 text-xs text-navy-500">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
});
Textarea.displayName = 'Textarea';
