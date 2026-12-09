import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { showLanguage, typeLocalized } from '@/test/localized';
import { renderWithProviders } from '@/test/render';

import * as api from '../products.api';
import { buildProduct } from '../products.fixtures';
import { ProductCreator } from './ProductCreator';
import { ProductForm } from './ProductForm';

vi.mock('../products.api');

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));

const drinks = { id: '00000000-0000-4000-8000-0000000000d1', label: 'Minuman' };
vi.mock('@/features/admin-categories', () => ({
  useCategories: () => ({ data: [] }),
  categoryOptions: () => [
    { value: drinks.id, label: drinks.label },
    { value: '00000000-0000-4000-8000-0000000000d2', label: 'Minuman › Kopi' },
  ],
}));

beforeEach(() => {
  router.push.mockReset();
});

const field = (name: string) => screen.getByRole('textbox', { name });

async function fillNewProduct() {
  await userEvent.type(field('Name (Bahasa Indonesia)'), 'Kopi Gayo');
  await showLanguage('Name', 'English');
  await userEvent.type(field('Name (English)'), 'Gayo Coffee');
  await userEvent.type(screen.getByLabelText('SKU'), 'kopi-250');
  await userEvent.type(screen.getByLabelText('Price (Rp)'), '150.000');
}

describe('ProductForm', () => {
  it('creates a physical product and opens its page', async () => {
    const created = buildProduct();
    vi.mocked(api.createProduct).mockResolvedValue(created);
    renderWithProviders(<ProductCreator />);

    expect(screen.getByRole('heading', { level: 1, name: 'New product' })).toBeInTheDocument();
    await fillNewProduct();
    await showLanguage('Slug', 'English');
    expect(field('Slug (English)')).toHaveValue('gayo-coffee');
    await userEvent.type(screen.getByLabelText('Stock'), '10');
    await userEvent.type(screen.getByLabelText('Weight (grams)'), '250');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Minuman');
    await userEvent.click(screen.getByRole('button', { name: 'Create product' }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith(`/admin/products/${created.id}`));
    expect(vi.mocked(api.createProduct).mock.calls[0]?.[0]).toMatchObject({
      type: 'physical',
      categoryId: drinks.id,
      slug: { id: 'kopi-gayo', en: 'gayo-coffee' },
      variant: { sku: 'KOPI-250', price: 150_000, weightG: 250 },
    });
  });

  it('asks how a digital product is delivered, and nothing about shipping', async () => {
    vi.mocked(api.createProduct).mockResolvedValue(buildProduct());
    renderWithProviders(<ProductForm />);

    await userEvent.selectOptions(screen.getByLabelText('Product type'), 'Digital');
    expect(screen.queryByLabelText('Weight (grams)')).not.toBeInTheDocument();
    await fillNewProduct();
    await userEvent.click(screen.getByRole('button', { name: 'Create product' }));

    expect(await screen.findByLabelText('Delivery')).toHaveAccessibleDescription(
      'This field is required.',
    );
    await userEvent.selectOptions(screen.getByLabelText('Delivery'), 'License key');
    await userEvent.click(screen.getByRole('button', { name: 'Create product' }));

    await waitFor(() => expect(api.createProduct).toHaveBeenCalled());
    expect(vi.mocked(api.createProduct).mock.calls[0]?.[0]).toMatchObject({
      type: 'digital',
      digitalDelivery: 'license_key',
      variant: { stock: 0, weightG: null },
    });
  });

  it('shows a taken SKU next to its field', async () => {
    vi.mocked(api.createProduct).mockRejectedValue(
      new ApiError(409, {
        error: {
          code: 'SKU_TAKEN',
          message: 'Taken',
          details: [{ path: 'body.variant.sku', message: 'Taken' }],
        },
      }),
    );
    renderWithProviders(<ProductForm />);

    await fillNewProduct();
    await userEvent.type(screen.getByLabelText('Stock'), '1');
    await userEvent.type(screen.getByLabelText('Weight (grams)'), '1');
    await userEvent.click(screen.getByRole('button', { name: 'Create product' }));

    await waitFor(() =>
      expect(screen.getByLabelText('SKU')).toHaveAccessibleDescription(
        /Another variant already uses this SKU/,
      ),
    );
    expect(router.push).not.toHaveBeenCalled();
  });

  async function addSizes() {
    await userEvent.click(screen.getByRole('button', { name: 'Add option' }));
    await typeLocalized('Option name', { id: 'Ukuran', en: 'Size' });
    const ukuran = screen.getByRole('group', { name: 'Ukuran' });
    await typeLocalized('Value 1', { id: '250 g', en: '250 g' }, ukuran);
    await userEvent.click(within(ukuran).getByRole('button', { name: 'Add a value to Ukuran' }));
    await typeLocalized('Value 2', { id: '1 kg', en: '1 kg' }, ukuran);
  }

  it('creates a product with options and a variant for each combination, some off sale', async () => {
    vi.mocked(api.createProduct).mockResolvedValue(buildProduct());
    renderWithProviders(<ProductForm />);

    await userEvent.type(field('Name (Bahasa Indonesia)'), 'Kopi Gayo');
    await showLanguage('Name', 'English');
    await userEvent.type(field('Name (English)'), 'Gayo Coffee');
    await userEvent.type(screen.getByLabelText('Price (Rp)'), '85000');
    await userEvent.type(screen.getByLabelText('Weight (grams)'), '250');
    await addSizes();

    expect(field('Price (Rp), 250 g')).toHaveValue('85000');
    expect(field('Price (Rp), 1 kg')).toHaveValue('85000');
    expect(field('Weight (g)')).toHaveValue('250');
    await userEvent.type(field('SKU, 250 g'), 'kopi-250');
    await userEvent.type(field('SKU, 1 kg'), 'kopi-1kg');
    await userEvent.clear(field('Price (Rp), 1 kg'));
    await userEvent.type(field('Price (Rp), 1 kg'), '300000');
    await userEvent.type(field('Stock to apply'), '10');
    await userEvent.click(screen.getByRole('button', { name: 'Apply to all variants' }));
    expect(screen.getByRole('checkbox', { name: 'On sale, 1 kg' })).toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: 'On sale, 1 kg' }));
    await userEvent.click(screen.getByRole('button', { name: 'Create product' }));

    await waitFor(() => expect(api.createProduct).toHaveBeenCalled());
    const body = vi.mocked(api.createProduct).mock.calls[0]?.[0];
    expect(body).not.toHaveProperty('variant');
    expect(body).toMatchObject({
      options: [
        {
          key: 'ukuran',
          name: { id: 'Ukuran', en: 'Size' },
          values: [{ key: '250-g' }, { key: '1-kg' }],
        },
      ],
      variants: [
        {
          sku: 'KOPI-250',
          price: 85_000,
          stock: 10,
          weightG: 250,
          isActive: true,
          optionValues: { ukuran: '250-g' },
        },
        {
          sku: 'KOPI-1KG',
          price: 300_000,
          stock: 10,
          weightG: 250,
          isActive: false,
          optionValues: { ukuran: '1-kg' },
        },
      ],
    });
  });

  it('creates variants that share stock when an option doesn’t split it', async () => {
    vi.mocked(api.createProduct).mockResolvedValue(buildProduct());
    renderWithProviders(<ProductForm />);

    await userEvent.type(field('Name (Bahasa Indonesia)'), 'Kopi Gayo');
    await showLanguage('Name', 'English');
    await userEvent.type(field('Name (English)'), 'Gayo Coffee');
    await userEvent.type(screen.getByLabelText('Price (Rp)'), '85000');
    await userEvent.type(screen.getByLabelText('Weight (grams)'), '250');
    await addSizes();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Each value has its own stock' }));
    await userEvent.type(field('SKU, 250 g'), 'kopi-250');
    await userEvent.type(field('SKU, 1 kg'), 'kopi-1kg');
    await userEvent.type(field('Stock, 250 g'), '20');

    expect(field('Stock, 1 kg')).toHaveValue('20');
    expect(field('Stock, 1 kg')).toHaveAccessibleDescription('Shares stock with 250 g');
    await userEvent.click(screen.getByRole('button', { name: 'Create product' }));

    await waitFor(() => expect(api.createProduct).toHaveBeenCalled());
    expect(vi.mocked(api.createProduct).mock.calls[0]?.[0]).toMatchObject({
      options: [{ key: 'ukuran', splitsStock: false }],
      variants: [{ stock: 20 }, { stock: 20 }],
    });
  });

  it('shows a taken SKU on its variant’s row', async () => {
    vi.mocked(api.createProduct).mockRejectedValue(
      new ApiError(409, {
        error: {
          code: 'SKU_TAKEN',
          message: 'Taken',
          details: [{ path: 'body.variants.1.sku', message: 'Taken' }],
        },
      }),
    );
    renderWithProviders(<ProductForm />);

    await userEvent.type(field('Name (Bahasa Indonesia)'), 'Kopi Gayo');
    await showLanguage('Name', 'English');
    await userEvent.type(field('Name (English)'), 'Gayo Coffee');
    await addSizes();
    await userEvent.type(field('SKU, 250 g'), 'kopi-250');
    await userEvent.type(field('SKU, 1 kg'), 'kopi-1kg');
    await userEvent.type(field('Price (Rp) to apply'), '85000');
    await userEvent.type(field('Stock to apply'), '10');
    await userEvent.click(screen.getByRole('button', { name: 'Apply to all variants' }));
    await userEvent.type(field('Weight (g)'), '250');
    await userEvent.click(screen.getByRole('button', { name: 'Create product' }));

    await waitFor(() =>
      expect(field('SKU, 1 kg')).toHaveAccessibleDescription(
        /Another variant already uses this SKU/,
      ),
    );
  });

  it('edits a product, keeping its slug as the name changes', async () => {
    const product = buildProduct({ status: 'draft' });
    vi.mocked(api.updateProduct).mockResolvedValue({ ...product, status: 'active' });
    renderWithProviders(<ProductForm product={product} />);

    expect(screen.queryByLabelText('SKU')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Product type')).toBeDisabled();
    await userEvent.type(field('Name (Bahasa Indonesia)'), ' Premium');
    expect(field('Slug (Bahasa Indonesia)')).toHaveValue('kopi-gayo');
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'Active');
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Changes saved.');
    expect(api.updateProduct).toHaveBeenCalledWith(
      product.id,
      expect.objectContaining({
        name: { id: 'Kopi Gayo Premium', en: 'Gayo Coffee' },
        slug: product.slug,
        status: 'active',
      }),
    );
  });

  it('explains how to bring back an archived product', () => {
    renderWithProviders(<ProductForm product={buildProduct({ status: 'archived' })} />);

    expect(screen.getByLabelText('Status')).toHaveValue('archived');
    expect(screen.getByLabelText('Status')).toHaveAccessibleDescription(
      'This product is archived. Choose draft or active to bring it back.',
    );
  });

  it('shows a failure that is not about one field on the whole form', async () => {
    vi.mocked(api.updateProduct).mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithProviders(<ProductForm product={buildProduct()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the server.");
  });
});
