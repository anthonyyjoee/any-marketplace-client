import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './card';

describe('Card', () => {
  it('renders its title, description, content and footer', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Kopi Gayo</CardTitle>
          <CardDescription>250 g</CardDescription>
        </CardHeader>
        <CardContent>Arabica</CardContent>
        <CardFooter>Rp 85.000</CardFooter>
      </Card>,
    );

    expect(screen.getByRole('heading', { name: 'Kopi Gayo' })).toBeInTheDocument();
    for (const text of ['250 g', 'Arabica', 'Rp 85.000']) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  });
});
