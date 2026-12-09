import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/**
 * Opens one language of a bilingual field, the group named `field` (inside `scope` when several
 * have that name), so its input can be found and typed in.
 */
export async function showLanguage(
  field: string,
  language: 'Bahasa Indonesia' | 'English',
  scope?: HTMLElement,
) {
  const group = (scope ? within(scope) : screen).getByRole('group', { name: field });
  await userEvent.click(within(group).getByRole('tab', { name: new RegExp(`^${language}`) }));
}

/** Types a bilingual field's text in both languages, Indonesian first. */
export async function typeLocalized(
  field: string,
  texts: { id: string; en: string },
  scope?: HTMLElement,
) {
  const group = (scope ? within(scope) : screen).getByRole('group', { name: field });
  await userEvent.type(
    within(group).getByRole('textbox', { name: `${field} (Bahasa Indonesia)` }),
    texts.id,
  );
  await showLanguage(field, 'English', scope);
  await userEvent.type(
    within(group).getByRole('textbox', { name: `${field} (English)` }),
    texts.en,
  );
}
