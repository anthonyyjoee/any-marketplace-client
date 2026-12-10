import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { chooseOption } from '@/test/select';

import { Select } from './select';

const STATUSES = [
  { value: '', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'draft', label: 'Draft', disabled: true },
];

describe('Select', () => {
  it('shows the chosen label and reports the new value, empty for the "all" option', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Select
        aria-label="Status"
        value="active"
        options={STATUSES}
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: 'Status' });
    expect(trigger).toHaveTextContent('Active');
    await chooseOption(user, 'Status', 'All statuses');

    expect(onValueChange).toHaveBeenCalledWith('');
  });

  it('checks the chosen option and keeps disabled ones out of reach', async () => {
    const user = userEvent.setup();
    render(<Select aria-label="Status" defaultValue="active" options={STATUSES} />);

    await user.click(screen.getByRole('combobox', { name: 'Status' }));
    const listbox = await screen.findByRole('listbox');
    expect(within(listbox).getByRole('option', { name: 'Active' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(within(listbox).getByRole('option', { name: 'Draft' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('remembers its own choice and sends it with a form', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <Select
          aria-label="Sort"
          name="sort"
          defaultValue="new"
          options={[
            { value: 'new', label: 'Newest' },
            { value: 'cheap', label: 'Cheapest' },
          ]}
        />
      </form>,
    );

    await chooseOption(user, 'Sort', 'Cheapest');

    expect(screen.getByRole('combobox', { name: 'Sort' })).toHaveTextContent('Cheapest');
    expect(new FormData(container.querySelector('form') ?? undefined).get('sort')).toBe('cheap');
  });

  it('shows the placeholder until something is chosen, and groups options', async () => {
    const user = userEvent.setup();
    render(
      <Select
        aria-label="Image shows"
        placeholder="Choose a value"
        options={[{ label: 'Roast', options: [{ value: 'roast:dark', label: 'Dark' }] }]}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: 'Image shows' });
    expect(trigger).toHaveTextContent('Choose a value');
    await user.click(trigger);
    expect(await screen.findByRole('group', { name: 'Roast' })).toBeInTheDocument();
  });

  it('can be disabled', () => {
    render(<Select aria-label="Status" disabled options={STATUSES} />);

    expect(screen.getByRole('combobox', { name: 'Status' })).toBeDisabled();
  });
});
