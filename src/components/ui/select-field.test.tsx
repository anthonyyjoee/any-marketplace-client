import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SelectField } from './select-field';

describe('SelectField', () => {
  it('labels the select and lists its options', () => {
    render(
      <SelectField id="status" label="Status" defaultValue="active">
        <option value="draft">Draft</option>
        <option value="active">Active</option>
      </SelectField>,
    );

    const select = screen.getByRole('combobox', { name: 'Status' });
    expect(select).toHaveValue('active');
    expect(select).not.toHaveAttribute('aria-describedby');
  });

  it('describes the select with its hint, then its error', () => {
    render(
      <SelectField id="delivery" label="Delivery" hint="How buyers get it" error="Choose one">
        <option value="">Choose</option>
      </SelectField>,
    );

    const select = screen.getByRole('combobox', { name: 'Delivery' });
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAccessibleDescription('How buyers get it Choose one');
  });
});
