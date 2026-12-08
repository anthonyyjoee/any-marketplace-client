import { useId } from 'react';
import type { ReactNode } from 'react';

type FormSectionProps = {
  /** Already translated, like `description`. */
  title: string;
  description?: string;
  /** Buttons for the section, such as "Add option". */
  actions?: ReactNode;
  children: ReactNode;
};

/** A titled part of a long admin page, such as a product's images. */
export function FormSection({ title, description, actions, children }: FormSectionProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 md:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="font-heading text-lg font-semibold">
            {title}
          </h2>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}
