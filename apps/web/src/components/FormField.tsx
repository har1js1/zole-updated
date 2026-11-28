import { cloneElement, isValidElement, useId, type ReactElement, type Ref } from 'react';

export function FormField({
  label,
  hint,
  controlRef,
  children,
}: {
  label: string;
  hint?: string;
  controlRef?: Ref<HTMLInputElement>;
  children: ReactElement<{ id?: string; className?: string; ref?: Ref<HTMLInputElement> }>;
}) {
  const id = useId();
  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        ref: controlRef,
        className: children.props.className ?? '',
      })
    : children;

  return (
    <div className="mb-5 last:mb-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-(--color-fg)">
        {label}
      </label>
      {hint ? <p className="mb-2 text-sm leading-snug text-(--color-muted)">{hint}</p> : null}
      {control}
    </div>
  );
}