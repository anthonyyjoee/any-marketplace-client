import type { ReactNode } from 'react';

type PageHeaderProps = {
  /** Already translated, like `description`. */
  title: string;
  description?: string;
  /** The page's main actions, such as "New category". */
  actions?: ReactNode;
};

/** The top of an admin page: its heading, what it's for, and its main actions. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">{title}</h1>
        {description ? <p className="text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
