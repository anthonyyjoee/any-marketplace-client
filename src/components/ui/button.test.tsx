import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './button';

describe('Button', () => {
  it('calls onClick when pressed', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('uses token classes for the chosen variant and size', () => {
    render(
      <Button variant="destructive" size="sm">
        Delete
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button).toHaveClass('bg-destructive', 'text-destructive-foreground', 'h-8');
  });

  it('renders its child with button styles when asChild is set', () => {
    render(
      <Button asChild>
        <a href="/cart">Cart</a>
      </Button>,
    );

    expect(screen.getByRole('link', { name: 'Cart' })).toHaveClass('bg-primary');
  });

  it('does not fire when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Pay
      </Button>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Pay' }));

    expect(onClick).not.toHaveBeenCalled();
  });
});
