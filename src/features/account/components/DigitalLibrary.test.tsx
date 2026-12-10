import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { fetchLibrary } from '../account.api';
import type { LibraryItem } from '../account.types';
import { DigitalLibrary } from './DigitalLibrary';

vi.mock('../account.api', () => ({ fetchLibrary: vi.fn() }));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) => (
    <a href={`/en${href}`} {...props} />
  ),
}));

const meta = { page: 1, pageSize: 10, total: 2, totalPages: 1 };

function item(overrides: Partial<LibraryItem> = {}): LibraryItem {
  return {
    orderNumber: 'INV-20261210-0001',
    paidAt: '2026-12-10T03:10:00.000Z',
    name: 'Recipe E-book',
    options: [],
    quantity: 1,
    files: [{ filename: 'Recipes.pdf', url: 'https://api.example/api/v1/downloads/t1' }],
    downloads: { used: 2, max: 5 },
    keys: [],
    missingKeys: 0,
    ...overrides,
  };
}

beforeEach(() => {
  vi.mocked(fetchLibrary).mockReset();
});

describe('DigitalLibrary', () => {
  it('links each file with the downloads left, and copies license keys', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    vi.mocked(fetchLibrary).mockResolvedValue({
      data: [
        item(),
        item({
          name: 'Photo Editor',
          quantity: 2,
          files: [],
          downloads: null,
          keys: ['KEY-AAAA-1111'],
          missingKeys: 1,
        }),
      ],
      meta,
    });
    renderWithProviders(<DigitalLibrary page={1} />);

    const entry = async (name: string) =>
      (await screen.findByRole('heading', { name })).closest('li') as HTMLElement;
    const [ebook, software] = [await entry('Recipe E-book'), await entry('Photo Editor')];
    expect(within(ebook).getByText('3 of 5 downloads left')).toBeInTheDocument();
    expect(within(ebook).getByRole('link', { name: 'Download Recipes.pdf' })).toHaveAttribute(
      'href',
      'https://api.example/api/v1/downloads/t1',
    );

    const panel = within(software);
    expect(panel.getByText('KEY-AAAA-1111')).toBeInTheDocument();
    expect(panel.getByText(/Still to come: 1 key,/)).toBeInTheDocument();
    await userEvent.click(panel.getByRole('button', { name: 'Copy' }));
    expect(writeText).toHaveBeenCalledWith('KEY-AAAA-1111');
    expect(await panel.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });

  it('stops linking a file once its downloads are used up', async () => {
    vi.mocked(fetchLibrary).mockResolvedValue({
      data: [item({ downloads: { used: 5, max: 5 } })],
      meta: { ...meta, total: 1 },
    });
    renderWithProviders(<DigitalLibrary page={1} />);

    expect(await screen.findByText('0 of 5 downloads left')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Download/ })).not.toBeInTheDocument();
  });

  it('invites a customer without digital products to shop', async () => {
    vi.mocked(fetchLibrary).mockResolvedValue({ data: [], meta: { ...meta, total: 0 } });
    renderWithProviders(<DigitalLibrary page={1} />);

    expect(
      await screen.findByText('You haven’t bought any digital products yet.'),
    ).toBeInTheDocument();
  });
});
