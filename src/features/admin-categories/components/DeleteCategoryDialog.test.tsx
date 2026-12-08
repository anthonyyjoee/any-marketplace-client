import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import * as api from '../categories.api';
import { buildCategory } from '../categories.fixtures';
import { DeleteCategoryDialog } from './DeleteCategoryDialog';

vi.mock('../categories.api');

const onClose = vi.fn();

beforeEach(() => {
  onClose.mockReset();
});

describe('DeleteCategoryDialog', () => {
  it('deletes an empty category once confirmed', async () => {
    vi.mocked(api.deleteCategory).mockResolvedValue();
    const category = buildCategory({ name: { id: 'Camilan', en: 'Snacks' } });
    renderWithProviders(<DeleteCategoryDialog category={category} onClose={onClose} />);

    expect(screen.getByRole('dialog', { name: 'Delete Camilan?' })).toHaveAccessibleDescription(
      "This category is empty. Deleting it can't be undone.",
    );
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.deleteCategory).toHaveBeenCalledWith(category.id, expect.anything());
  });

  it('says what to move first instead of offering to delete a category in use', () => {
    const category = buildCategory({ productCount: 1, childCount: 2 });
    renderWithProviders(<DeleteCategoryDialog category={category} onClose={onClose} />);

    expect(
      screen.getByText('It still has 1 product and 2 subcategories. Move or delete them first.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('shows why the API refused, and stays open', async () => {
    vi.mocked(api.deleteCategory).mockRejectedValue(
      new ApiError(409, { error: { code: 'CATEGORY_IN_USE', message: 'In use' } }),
    );
    renderWithProviders(<DeleteCategoryDialog category={buildCategory()} onClose={onClose} />);

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This category still has products or subcategories.',
    );
    expect(onClose).not.toHaveBeenCalled();
  });
});
