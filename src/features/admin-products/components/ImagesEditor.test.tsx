import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { showLanguage } from '@/test/localized';
import { renderWithProviders } from '@/test/render';
import { chooseOption } from '@/test/select';

import { MAX_IMAGE_BYTES } from '../admin-products.constants';
import * as media from '../media.api';
import type { AdminProductImage } from '../media.api';
import { buildProduct, uuid } from '../products.fixtures';
import { ImagesEditor } from './ImagesEditor';

vi.mock('../media.api');
vi.mock('../products.api');

function buildImage(sort: number): AdminProductImage {
  const id = uuid();
  return {
    id,
    url: `https://images.example.com/uploads/${id}`,
    alt: { id: '', en: '' },
    option: null,
    sort,
  };
}

const [first, second, third] = [buildImage(0), buildImage(1), buildImage(2)] as const;
const product = buildProduct({ images: [first, second, third] });

beforeEach(() => {
  vi.mocked(media.reorderProductImages).mockImplementation((_id, ids) =>
    Promise.resolve({
      ...product,
      images: ids.map((id) => product.images.find((image) => image.id === id) ?? first),
    }),
  );
});

const cards = () => screen.getAllByRole('listitem');

describe('ImagesEditor', () => {
  it('shows the images in order, the first as the main one', () => {
    renderWithProviders(<ImagesEditor product={product} />);

    expect(cards()).toHaveLength(3);
    expect(within(cards()[0] as HTMLElement).getByText('Main image')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Move image 1 earlier' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Move image 3 later' })).toBeDisabled();
  });

  it('moves an image with its arrow buttons and announces it', async () => {
    renderWithProviders(<ImagesEditor product={product} />);

    await userEvent.click(screen.getByRole('button', { name: 'Move image 2 earlier' }));

    expect(media.reorderProductImages).toHaveBeenCalledWith(product.id, [
      second.id,
      first.id,
      third.id,
    ]);
    expect(await screen.findByText('Image moved to position 1.')).toBeInTheDocument();
  });

  it('moves an image dropped on another one', async () => {
    renderWithProviders(<ImagesEditor product={product} />);

    fireEvent.dragStart(cards()[0] as HTMLElement);
    fireEvent.dragOver(cards()[2] as HTMLElement);
    fireEvent.drop(cards()[2] as HTMLElement);

    await waitFor(() =>
      expect(media.reorderProductImages).toHaveBeenCalledWith(product.id, [
        second.id,
        third.id,
        first.id,
      ]),
    );
  });

  it('saves an image’s alt text', async () => {
    vi.mocked(media.updateImageAlt).mockResolvedValue(product);
    renderWithProviders(<ImagesEditor product={product} />);
    const form = screen.getByRole('form', { name: 'Alt text of image 2' });

    await showLanguage('Alt text', 'English', form);
    await userEvent.type(within(form).getByRole('textbox', { name: 'Alt text (English)' }), 'Bag');
    await userEvent.click(within(form).getByRole('button', { name: 'Save text' }));

    expect(await within(form).findByRole('status')).toHaveTextContent('Saved.');
    expect(media.updateImageAlt).toHaveBeenCalledWith(product.id, second.id, { id: '', en: 'Bag' });
  });

  it('shows an image for an option value, and for any choice again', async () => {
    const roast = {
      key: 'roast',
      name: { id: 'Sangrai', en: 'Roast' },
      splitsStock: true,
      values: [
        { key: 'dark', label: { id: 'Gelap', en: 'Dark' } },
        { key: 'light', label: { id: 'Terang', en: 'Light' } },
      ],
    };
    const withOptions = { ...product, options: [roast] };
    const linked = { ...second, option: { key: 'roast', value: 'dark' } };
    vi.mocked(media.updateImageOption).mockResolvedValue({
      ...withOptions,
      images: [first, linked, third],
    });
    const { unmount } = renderWithProviders(<ImagesEditor product={withOptions} />);
    const select = screen.getByRole('combobox', { name: 'Show image 2 for' });

    expect(select).toHaveTextContent('Any choice');
    expect(select).toHaveAccessibleDescription(
      'When a buyer picks this value, the store shows this image.',
    );
    await chooseOption(userEvent, 'Show image 2 for', 'Gelap');

    expect(media.updateImageOption).toHaveBeenCalledWith(withOptions.id, second.id, {
      key: 'roast',
      value: 'dark',
    });
    // The page shows the saved product, with the image now linked to the value.
    unmount();
    renderWithProviders(
      <ImagesEditor product={{ ...withOptions, images: [first, linked, third] }} />,
    );
    expect(screen.getByRole('combobox', { name: 'Show image 2 for' })).toHaveTextContent('Gelap');
    await chooseOption(userEvent, 'Show image 2 for', 'Any choice');
    expect(media.updateImageOption).toHaveBeenLastCalledWith(withOptions.id, second.id, null);
  });

  it('has no option choice for a product without options', () => {
    renderWithProviders(<ImagesEditor product={product} />);

    expect(screen.queryByRole('combobox', { name: 'Show image 1 for' })).not.toBeInTheDocument();
  });

  it('deletes an image once confirmed, and shows a failure', async () => {
    vi.mocked(media.deleteProductImage)
      .mockRejectedValueOnce(new ApiError(404, { error: { code: 'NOT_FOUND', message: 'Gone' } }))
      .mockResolvedValueOnce();
    renderWithProviders(<ImagesEditor product={product} />);

    await userEvent.click(screen.getByRole('button', { name: 'Delete image 3' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete this image?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      "We couldn't find what you were looking for.",
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(media.deleteProductImage).toHaveBeenLastCalledWith(product.id, third.id);
  });

  it('uploads the chosen images, skipping the ones it can’t take', async () => {
    const empty = buildProduct();
    vi.mocked(media.uploadImage).mockResolvedValue({ kind: 'image', id: first.id, url: first.url });
    vi.mocked(media.addProductImage).mockResolvedValue({ ...empty, images: [first] });
    renderWithProviders(<ImagesEditor product={empty} />);
    const photo = new File(['x'], 'kopi.jpg', { type: 'image/jpeg' });
    const huge = new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], 'huge.png', { type: 'image/png' });
    const broken = new File(['x'], 'broken.jpg', { type: 'image/jpeg' });
    vi.mocked(media.uploadImage)
      .mockResolvedValueOnce({ kind: 'image', id: first.id, url: first.url })
      .mockRejectedValueOnce(
        new ApiError(415, { error: { code: 'UNSUPPORTED_MEDIA_TYPE', message: 'No' } }),
      );

    expect(screen.getByText('No images yet.')).toBeInTheDocument();
    await userEvent.upload(screen.getByLabelText('Upload images'), [photo, huge, broken]);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('huge.png: larger than 10 MB.');
    expect(alert).toHaveTextContent("broken.jpg: This file type isn't supported.");
    expect(media.addProductImage).toHaveBeenCalledTimes(1);
    expect(media.addProductImage).toHaveBeenCalledWith(empty.id, first.id);
  });

  it('stops uploading at ten images', () => {
    const full = buildProduct({
      images: Array.from({ length: 10 }, (_, index) => buildImage(index)),
    });
    renderWithProviders(<ImagesEditor product={full} />);

    expect(screen.getByRole('button', { name: 'Upload images' })).toBeDisabled();
    expect(screen.getByText('This product already has 10 images.')).toBeInTheDocument();
  });
});
