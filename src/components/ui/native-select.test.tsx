import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { NativeSelect } from './native-select';

describe('NativeSelect', () => {
  it('picks an option when labelled', async () => {
    render(
      <NativeSelect aria-label="Status" defaultValue="">
        <option value="">All</option>
        <option value="active">Active</option>
      </NativeSelect>,
    );

    const select = screen.getByRole('combobox', { name: 'Status' });
    await userEvent.selectOptions(select, 'Active');

    expect(select).toHaveValue('active');
  });
});
