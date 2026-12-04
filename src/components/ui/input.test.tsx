import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Input } from './input';

describe('Input', () => {
  it('accepts typing when labelled', async () => {
    render(
      <label>
        Email
        <Input type="email" />
      </label>,
    );

    const input = screen.getByRole('textbox', { name: 'Email' });
    await userEvent.type(input, 'budi@example.com');

    expect(input).toHaveValue('budi@example.com');
  });

  it('shows the error border when aria-invalid is set', () => {
    render(<Input aria-label="Phone" aria-invalid />);

    expect(screen.getByRole('textbox', { name: 'Phone' })).toHaveClass(
      'aria-invalid:border-destructive',
    );
  });
});
