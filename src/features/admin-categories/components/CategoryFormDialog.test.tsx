import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { showLanguage } from '@/test/localized';
import { renderWithProviders } from '@/test/render';
import { chooseOption } from '@/test/select';

import * as api from '../categories.api';
import type { AdminCategory } from '../categories.api';
import { buildCategory } from '../categories.fixtures';
import { CategoryFormDialog } from './CategoryFormDialog';

vi.mock('../categories.api');

const drinks = buildCategory({ name: { id: 'Minuman', en: 'Drinks' }, childCount: 1 });
const snacks = buildCategory({ name: { id: 'Camilan', en: 'Snacks' } });
const categories = [drinks, snacks];

const onClose = vi.fn();

beforeEach(() => {
  onClose.mockReset();
  vi.mocked(api.fetchCategories).mockResolvedValue(categories);
});

function renderDialog(category?: AdminCategory) {
  return renderWithProviders(
    <CategoryFormDialog category={category} categories={categories} onClose={onClose} />,
  );
}

const field = (name: string) => screen.getByRole('textbox', { name });

describe('CategoryFormDialog', () => {
  it('creates a category, suggesting slugs from the names', async () => {
    vi.mocked(api.createCategory).mockResolvedValue(buildCategory());
    const { queryClient } = renderDialog();
    const refresh = vi.spyOn(queryClient, 'invalidateQueries');

    await userEvent.type(field('Name (Bahasa Indonesia)'), 'Kopi Arabika');
    await showLanguage('Name', 'English');
    await userEvent.type(field('Name (English)'), 'Arabica Coffee');
    expect(field('Slug (Bahasa Indonesia)')).toHaveValue('kopi-arabika');
    await showLanguage('Slug', 'English');
    await userEvent.clear(field('Slug (English)'));
    await userEvent.type(field('Slug (English)'), 'arabica');
    await userEvent.type(field('Name (English)'), ' Beans');
    await chooseOption(userEvent, 'Parent category', 'Minuman');
    await userEvent.click(screen.getByRole('button', { name: 'Create category' }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.createCategory).toHaveBeenCalledWith({
      name: { id: 'Kopi Arabika', en: 'Arabica Coffee Beans' },
      slug: { id: 'kopi-arabika', en: 'arabica' },
      parentId: drinks.id,
    });
    expect(refresh).toHaveBeenCalledWith({ queryKey: ['admin', 'categories'] });
  });

  it('points at each field to fix before sending anything', async () => {
    renderDialog();

    await showLanguage('Slug', 'English');
    await userEvent.type(field('Slug (English)'), 'Not a slug!');
    await userEvent.click(screen.getByRole('button', { name: 'Create category' }));

    expect(field('Name (Bahasa Indonesia)')).toHaveAccessibleDescription('This field is required.');
    expect(field('Slug (English)')).toHaveAccessibleDescription(
      /Use lowercase letters, digits and single hyphens/,
    );
    expect(field('Slug (English)')).toHaveAttribute('aria-invalid', 'true');
    expect(api.createCategory).not.toHaveBeenCalled();
  });

  it('edits a category without changing its slug as the name changes', async () => {
    vi.mocked(api.updateCategory).mockResolvedValue(snacks);
    renderDialog(snacks);

    expect(field('Name (Bahasa Indonesia)')).toHaveValue('Camilan');
    await userEvent.type(field('Name (Bahasa Indonesia)'), ' Gurih');
    expect(field('Slug (Bahasa Indonesia)')).toHaveValue(snacks.slug.id);
    await userEvent.click(screen.getByRole('combobox', { name: 'Parent category' }));
    expect(await screen.findByRole('option', { name: 'Minuman' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Camilan' })).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.updateCategory).toHaveBeenCalledWith(snacks.id, {
      name: { id: 'Camilan Gurih', en: 'Snacks' },
      slug: snacks.slug,
      parentId: null,
    });
  });

  it('keeps a category with subcategories at the top level', () => {
    renderDialog(drinks);

    expect(screen.getByLabelText('Parent category')).toBeDisabled();
    expect(screen.getByLabelText('Parent category')).toHaveAccessibleDescription(
      'This category has subcategories, so it stays at the top level.',
    );
  });

  it('shows a taken slug next to its field and stays open', async () => {
    vi.mocked(api.updateCategory).mockRejectedValue(
      new ApiError(409, {
        error: {
          code: 'SLUG_TAKEN',
          message: 'Another category uses this slug',
          details: [{ path: 'body.slug.en', message: 'Already used by another category' }],
        },
      }),
    );
    renderDialog(snacks);

    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    // The slug turns to English, the language with the error.
    await waitFor(() =>
      expect(field('Slug (English)')).toHaveAccessibleDescription(
        'This slug is already in use. Choose another one.',
      ),
    );
    expect(onClose).not.toHaveBeenCalled();
  });

  it('shows a failure that is not about one field on the whole form', async () => {
    vi.mocked(api.createCategory).mockRejectedValue(new TypeError('Failed to fetch'));
    renderDialog();

    for (const name of ['Name', 'Slug']) {
      await userEvent.type(field(`${name} (Bahasa Indonesia)`), 'kopi');
      await showLanguage(name, 'English');
      await userEvent.type(field(`${name} (English)`), 'coffee');
    }
    await userEvent.click(screen.getByRole('button', { name: 'Create category' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the server.");
    expect(onClose).not.toHaveBeenCalled();
  });
});
