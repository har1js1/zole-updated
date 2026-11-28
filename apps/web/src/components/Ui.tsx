import { forwardRef, type ButtonHTMLAttributes, type PropsWithChildren } from 'react';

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

export function Title({ children, className = '' }: PropsWithChildren<{ className?: string }>) {
  return (
    <h1 className={`mb-1 text-center text-4xl font-semibold tracking-tight text-(--color-gold) ${className}`}>
      {children}
    </h1>
  );
}

export function Label({ children }: PropsWithChildren) {
  return <div className="mb-1 text-xs font-medium tracking-wide text-(--color-muted) uppercase">{children}</div>;
}

export function Button({
  type = 'button',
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
      type={type}
      className={`touch-target mb-2 w-full cursor-pointer rounded-xl border text-left text-base transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className = '', ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={`touch-target mb-2 w-full rounded-xl border border-[#21424a] bg-[#0b1f25] px-3 text-base text-(--color-fg) outline-none focus:border-[#4a9878]/60 focus:ring-2 focus:ring-(--color-accent)/40 ${className}`}
      {...props}
    />
  );
});

export function Textarea({ className = '', ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`mb-2 min-h-28 w-full rounded-xl border border-[#21424a] bg-[#0b1f25] px-3 py-2.5 text-base leading-relaxed text-(--color-fg) outline-none focus:border-[#4a9878]/60 focus:ring-2 focus:ring-(--color-accent)/40 ${className}`}
      {...props}
    />
  );
}