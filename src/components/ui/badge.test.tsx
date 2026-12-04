import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge } from './badge';

describe('Badge', () => {
  it('uses the sale tokens when the variant is sale', () => {
    render(<Badge variant="sale">-20%</Badge>);

    expect(screen.getByText('-20%')).toHaveClass('bg-sale', 'text-sale-foreground');
  });

  it('uses the primary tokens by default', () => {
    render(<Badge>New</Badge>);

    expect(screen.getByText('New')).toHaveClass('bg-primary');
  });
});
