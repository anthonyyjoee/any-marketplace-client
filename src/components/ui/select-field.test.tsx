import { zodResolver } from '@hookform/resolvers/zod';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { chooseOption } from '@/test/select';

import { FormSelectField, SelectField } from './select-field';

const STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
];

describe('SelectField', () => {
  it('labels the select and shows the chosen option', () => {
    render(<SelectField id="status" label="Status" defaultValue="active" options={STATUSES} />);

    const select = screen.getByRole('combobox', { name: 'Status' });
    expect(select).toHaveTextContent('Active');
    expect(select).not.toHaveAttribute('aria-describedby');
  });

  it('describes the select with its hint, then its error', () => {
    render(
      <SelectField
        id="delivery"
        label="Delivery"
        hint="How buyers get it"
        error="Choose one"
        options={[{ value: '', label: 'Choose' }]}
      />,
    );

    const select = screen.getByRole('combobox', { name: 'Delivery' });
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAccessibleDescription('How buyers get it Choose one');
  });
});

const schema = z.object({ status: z.string() });

function StatusForm({ onSubmit }: { onSubmit: (values: z.infer<typeof schema>) => void }) {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { status: 'draft' },
  });
  return (
    <form onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
      <FormSelectField
        id="status"
        label="Status"
        control={control}
        name="status"
        options={STATUSES}
      />
      <button type="submit">Save</button>
    </form>
  );
}

describe('FormSelectField', () => {
  it('shows the form value and submits the option chosen', async () => {
    const user = userEvent.setup();
    const submitted: unknown[] = [];
    render(<StatusForm onSubmit={(values) => submitted.push(values)} />);

    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveTextContent('Draft');
    await chooseOption(user, 'Status', 'Active');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(submitted).toEqual([{ status: 'active' }]);
  });
});
