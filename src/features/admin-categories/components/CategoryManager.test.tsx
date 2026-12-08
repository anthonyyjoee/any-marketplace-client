import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import * as api from '../categories.api';
import { buildCategory } from '../categories.fixtures';
import { CategoryManager } from './CategoryManager';

vi.mock('../categories.api');

const drinks = buildCategory({ name: { id: 'Minuman', en: 'Drinks' }, sort: 1, childCount: 1 });
const coffee = buildCategory({
  parentId: drinks.id,
  name: { id: 'Kopi', en: 'Coffee' },
  productCount: 4,
});
const snacks = buildCategory({ name: { id: 'Camilan', en: 'Snacks' }, sort: 2 });

beforeEach(() => {
  vi.mocked(api.fetchCategories).mockResolvedValue([snacks, coffee, drinks]);
});

function rowNames() {
  const rows = screen.getAllByRole('row').slice(1);
  return rows.map((row) => within(row).getAllByRole('cell')[0]?.textContent);
}

describe('CategoryManager', () => {
  it('lists categories in store order with their counts', async () => {
    renderWithProviders(<CategoryManager />);

    expect(await screen.findByText('Kopi')).toBeInTheDocument();
    expect(rowNames()).toEqual([
      'MinumanDrinks',
      'KopiCoffeeSubcategory of Minuman',
      'CamilanSnacks',
    ]);
    const coffeeRow = screen.getByRole('row', { name: /Kopi/ });
    expect(within(coffeeRow).getByRole('cell', { name: '4' })).toBeInTheDocument();
  });

  it('says so when there are no categories yet', async () => {
    vi.mocked(api.fetchCategories).mockResolvedValue([]);
    renderWithProviders(<CategoryManager />);

    expect(await screen.findByText('No categories yet. Add your first one.')).toBeInTheDocument();
  });

  it('moves a category among its siblings and announces where it went', async () => {
    const moved = [{ ...snacks, sort: 1 }, { ...drinks, sort: 2 }, coffee];
    vi.mocked(api.reorderCategories).mockResolvedValue(moved);
    renderWithProviders(<CategoryManager />);

    const moveUp = await screen.findByRole('button', { name: 'Move Camilan up' });
    expect(screen.getByRole('button', { name: 'Move Minuman up' })).toBeDisabled();
    await userEvent.click(moveUp);

    expect(api.reorderCategories).toHaveBeenCalledWith(null, [snacks.id, drinks.id]);
    expect(await screen.findByRole('status')).toHaveTextContent('Camilan moved to position 1.');
    expect(rowNames()[0]).toBe('CamilanSnacks');
  });

  it('shows why a move failed', async () => {
    vi.mocked(api.reorderCategories).mockRejectedValue(
      new ApiError(400, { error: { code: 'VALIDATION_ERROR', message: 'Stale list' } }),
    );
    renderWithProviders(<CategoryManager />);

    await userEvent.click(await screen.findByRole('button', { name: 'Move Minuman down' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("Some of the details aren't valid.");
  });

  it('offers to try again when the list cannot be loaded', async () => {
    vi.mocked(api.fetchCategories).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithProviders(<CategoryManager />);

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the server.");
    expect(screen.getByRole('button', { name: 'New category' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Kopi')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('opens the form to add or edit, and the delete confirmation', async () => {
    renderWithProviders(<CategoryManager />);

    await userEvent.click(await screen.findByRole('button', { name: 'New category' }));
    expect(screen.getByRole('dialog', { name: 'New category' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    await userEvent.click(screen.getByRole('button', { name: 'Edit Camilan' }));
    expect(screen.getByRole('dialog', { name: 'Edit category' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');

    await userEvent.click(screen.getByRole('button', { name: 'Delete Camilan' }));
    expect(screen.getByRole('dialog', { name: 'Delete Camilan?' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
