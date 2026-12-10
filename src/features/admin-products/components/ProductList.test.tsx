import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';
import { chooseOption } from '@/test/select';

import * as api from '../products.api';
import { buildListItem, buildProduct } from '../products.fixtures';
import { ProductList } from './ProductList';

vi.mock('../products.api');

const navigation = vi.hoisted(() => ({ search: '', replace: vi.fn(), push: vi.fn() }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/products',
  useRouter: () => ({ replace: navigation.replace, push: navigation.push }),
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

const coffee = buildListItem({
  name: { id: 'Kopi Gayo', en: 'Gayo Coffee' },
  priceMin: 90_000,
  priceMax: 150_000,
  totalStock: 30,
  variantCount: 3,
  imageUrl: 'https://images.example.com/uploads/abc',
});
const ebook = buildListItem({
  type: 'digital',
  status: 'draft',
  name: { id: 'Resep Nusantara', en: 'Nusantara Recipes' },
  priceMin: 50_000,
  priceMax: 50_000,
});

beforeEach(() => {
  navigation.search = '';
  navigation.replace.mockReset();
  navigation.push.mockReset();
  vi.mocked(api.fetchProducts).mockResolvedValue({
    data: [coffee, ebook],
    meta: { page: 1, pageSize: 20, total: 2, totalPages: 1 },
  });
});

const lastUrl = () => navigation.replace.mock.calls.at(-1)?.[0] as string;

describe('ProductList', () => {
  it('shows each product’s price, stock and status', async () => {
    renderWithProviders(<ProductList />);

    const coffeeRow = await screen.findByRole('row', { name: /Kopi Gayo/ });
    expect(coffeeRow).toHaveTextContent(/Rp\s90\.000 – Rp\s150\.000/);
    expect(coffeeRow).toHaveTextContent('3 variants');
    expect(within(coffeeRow).getByRole('cell', { name: '30' })).toBeInTheDocument();
    const ebookRow = screen.getByRole('row', { name: /Resep Nusantara/ });
    expect(ebookRow).toHaveTextContent('Draft');
    expect(ebookRow).toHaveTextContent('Not tracked');
    expect(screen.getByText('Page 1 of 1 · 2 items')).toBeInTheDocument();
    expect(within(coffeeRow).getByRole('link', { name: 'Kopi Gayo' })).toHaveAttribute(
      'href',
      `/admin/products/${coffee.id}`,
    );
    expect(screen.getByRole('link', { name: 'New product' })).toHaveAttribute(
      'href',
      '/admin/products/new',
    );
  });

  it('asks the API for the search, filters, sort and page in the URL', async () => {
    navigation.search = 'q=kopi&status=archived&type=digital&sort=name:asc&page=2';
    renderWithProviders(<ProductList />);

    await screen.findByRole('row', { name: /Kopi Gayo/ });
    expect(api.fetchProducts).toHaveBeenCalledWith({
      page: 2,
      pageSize: 20,
      q: 'kopi',
      status: 'archived',
      type: 'digital',
      sort: 'name:asc',
    });
    expect(screen.getByRole('searchbox', { name: 'Search name or SKU' })).toHaveValue('kopi');
  });

  it('ignores filter values the API doesn’t know', async () => {
    navigation.search = 'status=deleted&type=service&sort=price:asc';
    renderWithProviders(<ProductList />);

    await screen.findByRole('row', { name: /Kopi Gayo/ });
    expect(api.fetchProducts).toHaveBeenCalledWith({
      page: 1,
      pageSize: 20,
      sort: 'updatedAt:desc',
    });
  });

  it('puts filter and sort changes in the URL', async () => {
    renderWithProviders(<ProductList />);
    await screen.findByRole('row', { name: /Kopi Gayo/ });

    await chooseOption(userEvent, 'Status', 'Archived');
    expect(lastUrl()).toBe('/admin/products?status=archived');
    await chooseOption(userEvent, 'Type', 'Digital');
    expect(lastUrl()).toBe('/admin/products?type=digital');
    await userEvent.click(screen.getByRole('button', { name: 'Product' }));
    expect(lastUrl()).toBe('/admin/products?sort=name%3Aasc');
    await userEvent.type(screen.getByRole('searchbox'), 'teh{Enter}');
    expect(lastUrl()).toBe('/admin/products?q=teh');
  });

  it('pages through the list', async () => {
    vi.mocked(api.fetchProducts).mockResolvedValue({
      data: [coffee],
      meta: { page: 1, pageSize: 20, total: 41, totalPages: 3 },
    });
    renderWithProviders(<ProductList />);

    await userEvent.click(await screen.findByRole('button', { name: 'Next' }));

    expect(lastUrl()).toBe('/admin/products?page=2');
  });

  it('offers to try again when the list cannot be loaded', async () => {
    vi.mocked(api.fetchProducts).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithProviders(<ProductList />);

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the server.");
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('row', { name: /Kopi Gayo/ })).toBeInTheDocument();
  });

  it('opens a product’s price and stock', async () => {
    vi.mocked(api.fetchProduct).mockResolvedValue(buildProduct({ id: coffee.id }));
    renderWithProviders(<ProductList />);

    await userEvent.click(
      await screen.findByRole('button', { name: 'Edit price and stock of Kopi Gayo' }),
    );

    const dialog = screen.getByRole('dialog', { name: 'Price and stock' });
    expect(await within(dialog).findByLabelText('Price (Rp), Main variant')).toHaveValue('150000');
    expect(api.fetchProduct).toHaveBeenCalledWith(coffee.id);
    await userEvent.click(
      within(dialog).getAllByRole('button', { name: 'Close' })[0] as HTMLElement,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('duplicates a product and opens the copy', async () => {
    const copy = buildProduct({ status: 'draft' });
    vi.mocked(api.duplicateProduct).mockResolvedValue(copy);
    renderWithProviders(<ProductList />);

    await userEvent.click(await screen.findByRole('button', { name: 'Duplicate Kopi Gayo' }));

    expect(api.duplicateProduct).toHaveBeenCalledWith(coffee.id);
    await waitFor(() => expect(navigation.push).toHaveBeenCalledWith(`/admin/products/${copy.id}`));
  });

  it('says why a product could not be duplicated', async () => {
    vi.mocked(api.duplicateProduct).mockRejectedValue(
      new ApiError(409, { error: { code: 'SKU_TAKEN', message: 'SKU taken' } }),
    );
    renderWithProviders(<ProductList />);

    await userEvent.click(await screen.findByRole('button', { name: 'Duplicate Kopi Gayo' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/^Couldn't duplicate Kopi Gayo: /);
    expect(navigation.push).not.toHaveBeenCalled();
  });

  it('archives a product after asking', async () => {
    vi.mocked(api.archiveProduct).mockResolvedValue(
      buildProduct({ id: coffee.id, status: 'archived' }),
    );
    renderWithProviders(<ProductList />);

    await userEvent.click(await screen.findByRole('button', { name: 'Archive Kopi Gayo' }));
    const dialog = screen.getByRole('dialog', { name: 'Archive this product?' });
    expect(dialog).toHaveTextContent('Kopi Gayo is hidden from the store');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }));

    expect(api.archiveProduct).toHaveBeenCalledWith(coffee.id);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(api.fetchProducts).toHaveBeenCalledTimes(2);
  });

  it('keeps the archive dialog open with the reason when archiving fails', async () => {
    vi.mocked(api.archiveProduct).mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithProviders(<ProductList />);

    await userEvent.click(await screen.findByRole('button', { name: 'Archive Kopi Gayo' }));
    const dialog = screen.getByRole('dialog', { name: 'Archive this product?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent("Can't reach the server.");
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('offers no archive button for an archived product', async () => {
    vi.mocked(api.fetchProducts).mockResolvedValue({
      data: [{ ...coffee, status: 'archived' }],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });
    renderWithProviders(<ProductList />);

    await screen.findByRole('button', { name: 'Duplicate Kopi Gayo' });
    expect(screen.queryByRole('button', { name: 'Archive Kopi Gayo' })).not.toBeInTheDocument();
  });

  it('archives the ticked products at once and says what happened', async () => {
    vi.mocked(api.archiveProducts).mockResolvedValue([
      { id: coffee.id, result: 'archived' },
      { id: ebook.id, result: 'not_found' },
    ]);
    const user = userEvent.setup();
    renderWithProviders(<ProductList />);

    await user.click(await screen.findByRole('checkbox', { name: 'Select Kopi Gayo' }));
    await user.click(screen.getByRole('checkbox', { name: 'Select Resep Nusantara' }));
    const bar = screen.getByRole('region', { name: 'Selected rows' });
    expect(bar).toHaveTextContent('2 selected');
    await user.click(within(bar).getByRole('button', { name: 'Archive selected' }));
    const dialog = screen.getByRole('dialog', { name: 'Archive 2 products?' });
    await user.click(within(dialog).getByRole('button', { name: 'Archive' }));

    expect(api.archiveProducts).toHaveBeenCalledWith([coffee.id, ebook.id]);
    expect(await screen.findByRole('status')).toHaveTextContent(
      '1 product archived. 1 was already archived or no longer exists.',
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Selected rows' })).not.toBeInTheDocument();
  });
});
