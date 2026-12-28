import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';

export function Button({ variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }) {
  return <button className={`pc-button pc-button-${variant} ${className}`.trim()} {...props} />;
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`pc-card ${className}`.trim()}>{children}</section>;
}

export function Badge({ children, tone = 'gold' }: { children: ReactNode; tone?: 'gold' | 'muted' | 'success' | 'danger' }) {
  return <span className={`pc-badge pc-badge-${tone}`}>{children}</span>;
}

export function TextInput({ label, className = '', ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={`pc-field ${className}`.trim()}>
      <span>{label}</span>
      <input {...props} />
    </label>
  );
}

export function Spinner({ label = 'Cargando' }: { label?: string }) {
  return <span className="pc-spinner" role="status" aria-label={label} />;
}
