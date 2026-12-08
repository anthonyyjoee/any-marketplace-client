import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import * as media from '../media.api';
import { buildProduct } from '../products.fixtures';
import { LicenseKeysEditor } from './LicenseKeysEditor';

vi.mock('../media.api');
vi.mock('../products.api');

const software = buildProduct({
  type: 'digital',
  digitalDelivery: 'license_key',
  licenseKeys: { available: 3, low: true },
});

describe('LicenseKeysEditor', () => {
  it('shows how many keys are left and warns when few are', () => {
    renderWithProviders(<LicenseKeysEditor product={software} />);

    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Running low')).toBeInTheDocument();
  });

  it('imports pasted keys and says what happened', async () => {
    vi.mocked(media.importLicenseKeys).mockResolvedValue({
      added: 2,
      skipped: 1,
      available: 5,
      low: true,
    });
    renderWithProviders(<LicenseKeysEditor product={software} />);
    const box = screen.getByLabelText('New keys');

    await userEvent.type(box, 'AAAA-1111{Enter}{Enter}BBBB-2222{Enter}AAAA-1111');
    expect(box).toHaveAccessibleDescription(/Now: 3 keys\./);
    await userEvent.click(screen.getByRole('button', { name: 'Import keys' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '2 keys added, 1 skipped (repeated or already in a pool). Available: 5.',
    );
    expect(media.importLicenseKeys).toHaveBeenCalledWith(software.id, [
      'AAAA-1111',
      'BBBB-2222',
      'AAAA-1111',
    ]);
    expect(box).toHaveValue('');
  });

  it('checks the list before importing', async () => {
    renderWithProviders(<LicenseKeysEditor product={software} />);

    await userEvent.click(screen.getByRole('button', { name: 'Import keys' }));
    expect(screen.getByLabelText('New keys')).toHaveAccessibleDescription(
      /Paste at least one key\./,
    );

    await userEvent.type(screen.getByLabelText('New keys'), 'x'.repeat(201));
    await userEvent.click(screen.getByRole('button', { name: 'Import keys' }));
    expect(screen.getByText('Keys have at most 200 characters.')).toBeInTheDocument();
    expect(media.importLicenseKeys).not.toHaveBeenCalled();
  });

  it('shows a failed import', async () => {
    vi.mocked(media.importLicenseKeys).mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithProviders(<LicenseKeysEditor product={{ ...software, licenseKeys: null }} />);

    expect(screen.getByText('0')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('New keys'), 'KEY');
    await userEvent.click(screen.getByRole('button', { name: 'Import keys' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the server.");
  });
});
