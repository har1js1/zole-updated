import type { PropsWithChildren, ReactNode } from 'react';

export function WizardAccordion({
  step,
  title,
  summary,
  done,
  open,
  locked,
  onToggle,
  children,
}: PropsWithChildren<{
  step: number;
  title: string;
  summary?: ReactNode;
  done: boolean;
  open: boolean;
  locked: boolean;
  onToggle: () => void;
}>) {
  return (
    <div
      className={`mb-2 overflow-hidden rounded-2xl border bg-linear-to-b from-[#143139] to-[#102a31] shadow-lg ${
        open ? 'border-[#2f5a64]' : 'border-[#21424a]'
      } ${locked ? 'opacity-55' : ''}`}
    >
      <button
        type="button"
        disabled={locked}
        onClick={onToggle}
        className="touch-target flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left disabled:cursor-not-allowed"
        aria-expanded={open}
      >
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${
            done ? 'bg-[#4a9878]/25 text-[#5bb690]' : 'bg-[#0b1f25] text-(--color-muted)'
          }`}
          aria-hidden
        >
          {done ? '✓' : step}
        </span>
        <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
          <span className="shrink-0 text-base font-medium text-(--color-fg)">{title}</span>
          {!open && summary ? (
            <>
              <span className="shrink-0 text-(--color-muted)" aria-hidden>
                ·
              </span>
              <span className="truncate text-sm font-normal text-(--color-muted)">{summary}</span>
            </>
          ) : null}
        </span>
        <span className="shrink-0 text-lg text-(--color-muted)" aria-hidden>
          {open ? '▾' : '▸'}
        </span>
      </button>
      {open ? <div className="border-t border-[#21424a]/80 px-4 pb-4 pt-2">{children}</div> : null}
    </div>
  );
}