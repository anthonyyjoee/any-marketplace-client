import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FilterSelect } from './FilterSelect';

describe('FilterSelect', () => {
  it('offers the options under its label and reports the choice', async () => {
    const onChange = vi.fn();
    render(
      <FilterSelect
        id="status"
        label="Status"
        value=""
        options={[
          { value: '', label: 'All' },
          { value: 'draft', label: 'Draft' },
        ]}
        onChange={onChange}
      />,
    );

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'Draft');

    expect(onChange).toHaveBeenCalledWith('draft');
  });
});
