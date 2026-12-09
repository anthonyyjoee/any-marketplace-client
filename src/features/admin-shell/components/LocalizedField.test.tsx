import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';

import { showLanguage } from '@/test/localized';

import en from '../../../../messages/en.json';
import { LocalizedField } from './LocalizedField';

type Values = { name: { id: string; en: string } };
type Errors = Partial<Record<'id' | 'en', string>>;

function NameForm({
  onValues,
  multiline,
  errors,
}: {
  onValues: (values: Values) => void;
  multiline?: boolean;
  errors?: Errors;
}) {
  const { register, handleSubmit } = useForm<Values>({
    defaultValues: { name: { id: 'Kopi', en: '' } },
  });
  return (
    <form onSubmit={(event) => void handleSubmit(onValues)(event)}>
      <LocalizedField
        id="name"
        label="Name"
        hint="Shown on the product page"
        inputs={{ id: register('name.id'), en: register('name.en') }}
        errors={errors}
        multiline={multiline}
      />
      <button type="submit">Save</button>
    </form>
  );
}

function renderForm({ multiline = false, errors }: { multiline?: boolean; errors?: Errors } = {}) {
  const onValues = vi.fn();
  const view = render(
    <NextIntlClientProvider locale="en" messages={en}>
      <NameForm onValues={onValues} multiline={multiline} errors={errors} />
    </NextIntlClientProvider>,
  );
  const rerender = (next: Errors) =>
    view.rerender(
      <NextIntlClientProvider locale="en" messages={en}>
        <NameForm onValues={onValues} multiline={multiline} errors={next} />
      </NextIntlClientProvider>,
    );
  return { onValues, rerender };
}

const input = (language: string) => screen.queryByRole('textbox', { name: `Name (${language})` });

describe('LocalizedField', () => {
  it('shows one language at a time, Indonesian first', async () => {
    const { onValues } = renderForm();

    expect(screen.getByRole('group', { name: 'Name' })).toHaveAccessibleDescription(
      'Shown on the product page',
    );
    expect(screen.getByRole('tab', { name: 'Bahasa Indonesia' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(input('Bahasa Indonesia')).toHaveValue('Kopi');
    expect(input('English')).not.toBeInTheDocument();

    await showLanguage('Name', 'English');
    expect(input('Bahasa Indonesia')).not.toBeInTheDocument();
    await userEvent.type(input('English') as HTMLElement, 'Coffee');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onValues).toHaveBeenCalledWith(
      { name: { id: 'Kopi', en: 'Coffee' } },
      expect.anything(),
    );
  });

  it('switches languages with the arrow keys', async () => {
    renderForm();

    await userEvent.click(screen.getByRole('tab', { name: 'Bahasa Indonesia' }));
    await userEvent.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'English' })).toHaveFocus();
    expect(input('English')).toBeVisible();
  });

  it('marks a language with an error and turns to it', () => {
    const { rerender } = renderForm();

    rerender({ en: 'This field is not valid.' });

    expect(screen.getByRole('tab', { name: 'English (has an error)' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const english = input('English');
    expect(english).toHaveAttribute('aria-invalid', 'true');
    expect(english).toHaveAccessibleDescription('This field is not valid.');
  });

  it('stays on the language shown when it has an error too', () => {
    renderForm({ errors: { id: 'Required.', en: 'Not valid.' } });

    expect(input('Bahasa Indonesia')).toHaveAccessibleDescription('Required.');
    expect(screen.getByRole('tab', { name: 'English (has an error)' })).toBeInTheDocument();
  });

  it('uses text areas for longer text', () => {
    renderForm({ multiline: true });

    expect(input('Bahasa Indonesia')?.tagName).toBe('TEXTAREA');
  });
});
