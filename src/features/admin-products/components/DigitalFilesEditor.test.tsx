import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import { MAX_DIGITAL_FILE_BYTES } from '../admin-products.constants';
import * as media from '../media.api';
import { buildProduct, uuid } from '../products.fixtures';
import { DigitalFilesEditor } from './DigitalFilesEditor';

vi.mock('../media.api');
vi.mock('../products.api');

const pdf = {
  id: uuid(),
  filename: 'Resep.pdf',
  sizeBytes: 13_002_342,
  createdAt: '2026-12-01T03:00:00.000Z',
};
const ebook = buildProduct({ type: 'digital', digitalDelivery: 'file', digitalFiles: [pdf] });

describe('DigitalFilesEditor', () => {
  it('lists the files with their size and date', () => {
    renderWithProviders(<DigitalFilesEditor product={ebook} />);

    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent('Resep.pdf');
    expect(item).toHaveTextContent('12,4 MB · uploaded 1 Des 2026');
  });

  it('uploads a file and attaches it under its name', async () => {
    const empty = buildProduct({ type: 'digital', digitalDelivery: 'file' });
    vi.mocked(media.uploadDigitalFile).mockResolvedValue({
      kind: 'digital-file',
      storageKey: 'files/abc',
      filename: 'Resep.epub',
      sizeBytes: 10,
      contentType: 'application/epub+zip',
    });
    vi.mocked(media.addDigitalFile).mockResolvedValue({ ...empty, digitalFiles: [pdf] });
    renderWithProviders(<DigitalFilesEditor product={empty} />);

    expect(screen.getByText(/No files yet/)).toBeInTheDocument();
    await userEvent.upload(
      screen.getByLabelText('Upload a file'),
      new File(['epub'], 'Resep.epub'),
    );

    await waitFor(() =>
      expect(media.addDigitalFile).toHaveBeenCalledWith(empty.id, {
        storageKey: 'files/abc',
        filename: 'Resep.epub',
      }),
    );
  });

  it('says why a file was not added', async () => {
    vi.mocked(media.uploadDigitalFile).mockRejectedValue(
      new ApiError(413, { error: { code: 'PAYLOAD_TOO_LARGE', message: 'Big' } }),
    );
    renderWithProviders(<DigitalFilesEditor product={ebook} />);
    const input = screen.getByLabelText('Upload a file');

    await userEvent.upload(
      input,
      new File([new Uint8Array(MAX_DIGITAL_FILE_BYTES + 1)], 'huge.zip'),
    );
    expect(screen.getByRole('alert')).toHaveTextContent('huge.zip: larger than 100 MB.');
    expect(media.uploadDigitalFile).not.toHaveBeenCalled();

    await userEvent.upload(input, new File(['x'], 'x.zip'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      "x.zip: That's too much data to send at once.",
    );
  });

  it('stops at five files', () => {
    const files = Array.from({ length: 5 }, () => ({ ...pdf, id: uuid() }));
    renderWithProviders(<DigitalFilesEditor product={{ ...ebook, digitalFiles: files }} />);

    expect(screen.getByRole('button', { name: 'Upload a file' })).toBeDisabled();
    expect(screen.getByText('This product already has 5 files.')).toBeInTheDocument();
  });

  it('deletes a file once confirmed', async () => {
    vi.mocked(media.deleteDigitalFile).mockResolvedValue();
    renderWithProviders(<DigitalFilesEditor product={ebook} />);

    await userEvent.click(screen.getByRole('button', { name: 'Delete Resep.pdf' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete Resep.pdf?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(media.deleteDigitalFile).toHaveBeenCalledWith(ebook.id, pdf.id);
  });
});
