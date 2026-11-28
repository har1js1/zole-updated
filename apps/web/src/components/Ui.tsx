import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';

export function Shell({ children }: PropsWithChildren) {
  return <div className="mx-auto max-w-xl px-4 pb-10 pt-6">{children}</div>;
}

export function Card({ children, className = '' }: PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={`mb-4 rounded-2xl border border-[#21424a] bg-linear-to-b from-[#143139] to-[#102a31] p-4 shadow-lg ${className}`}
    >
      {children}
    </div>
  );
}

export function Title({ children }: PropsWithChildren) {
  return <h1 className="mb-1 text-center text-4xl font-semibold tracking-tight text-(--color-gold)">{children}</h1>;
}

export function Label({ children }: PropsWithChildren) {
  return <div className="mb-1 text-xs font-medium tracking-wide text-(--color-muted) uppercase">{children}</div>;
}

export function Button({
  variant = 'default',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default' | 'primary' | 'danger' }) {
  const variants = {
    default: 'bg-[#133038] border-[#21424a] text-(--color-fg)',
    primary: 'bg-linear-to-b from-[#5bb690] to-[#3f8a6b] border-[#5bb690] text-[#06140f] font-semibold',
    danger: 'bg-(--color-danger) border-(--color-danger) text-white',
  };
  return (
    <button
      type="button"
      className={`touch-target mb-2 w-full rounded-xl border text-left text-base transition active:scale-[0.98] disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className="touch-target mb-2 w-full rounded-xl border border-[#21424a] bg-[#0b1f25] px-3 text-(--color-fg) outline-none focus:ring-2 focus:ring-(--color-accent)"
      {...props}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className="mb-2 min-h-28 w-full rounded-xl border border-[#21424a] bg-[#0b1f25] px-3 py-2 text-(--color-fg) outline-none focus:ring-2 focus:ring-(--color-accent)"
      {...props}
    />
  );
}