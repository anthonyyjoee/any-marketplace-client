import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';

import en from '../../../../messages/en.json';
import { LocalizedField } from './LocalizedField';

type Values = { name: { id: string; en: string } };

function NameForm({
  onValues,
  multiline,
}: {
  onValues: (values: Values) => void;
  multiline?: boolean;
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
        errors={{ en: 'This field is not valid.' }}
        multiline={multiline}
      />
      <button type="submit">Save</button>
    </form>
  );
}

function renderForm(multiline = false) {
  const onValues = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <NameForm onValues={onValues} multiline={multiline} />
    </NextIntlClientProvider>,
  );
  return onValues;
}

describe('LocalizedField', () => {
  it('groups one input per language under the field’s name', async () => {
    const onValues = renderForm();

    expect(screen.getByRole('group', { name: 'Name' })).toHaveAccessibleDescription(
      'Shown on the product page',
    );
    await userEvent.type(screen.getByRole('textbox', { name: 'Name (English)' }), 'Coffee');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByRole('textbox', { name: 'Name (Bahasa Indonesia)' })).toHaveValue('Kopi');
    expect(onValues).toHaveBeenCalledWith(
      { name: { id: 'Kopi', en: 'Coffee' } },
      expect.anything(),
    );
  });

  it('shows an error under the language it is about', () => {
    renderForm();

    const english = screen.getByRole('textbox', { name: 'Name (English)' });
    expect(english).toHaveAttribute('aria-invalid', 'true');
    expect(english).toHaveAccessibleDescription('This field is not valid.');
    expect(screen.getByRole('textbox', { name: 'Name (Bahasa Indonesia)' })).not.toHaveAttribute(
      'aria-invalid',
    );
  });

  it('uses text areas for longer text', () => {
    renderForm(true);

    expect(screen.getByRole('textbox', { name: 'Name (English)' }).tagName).toBe('TEXTAREA');
  });
});
