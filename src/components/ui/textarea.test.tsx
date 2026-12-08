import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Textarea } from './textarea';

describe('Textarea', () => {
  it('accepts several lines when labelled', async () => {
    render(<Textarea aria-label="Description" />);

    const textarea = screen.getByRole('textbox', { name: 'Description' });
    await userEvent.type(textarea, 'Line one{enter}Line two');

    expect(textarea).toHaveValue('Line one\nLine two');
  });
});
