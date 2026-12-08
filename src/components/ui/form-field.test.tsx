import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FormField } from './form-field';

describe('FormField', () => {
  it('labels the input', () => {
    render(<FormField id="email" label="Email" />);
    const input = screen.getByLabelText('Email');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('links the error message to the input', () => {
    render(<FormField id="email" label="Email" error="Enter a valid email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter a valid email');
  });

  it('describes the input with its hint, then its error', () => {
    render(<FormField id="price" label="Price" hint="Whole rupiah" error="Too large" />);

    expect(screen.getByLabelText('Price')).toHaveAccessibleDescription('Whole rupiah Too large');
  });
});
