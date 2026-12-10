import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import * as api from '../content.api';
import { LANDING_EN, LANDING_ID } from '../content.fixtures';
import { ContentEditor } from './ContentEditor';

vi.mock('../content.api');

type User = ReturnType<typeof userEvent.setup>;

const saveButton = () => screen.getByRole('button', { name: 'Save landing page' });

/** Types a text in both languages of one field inside `scope`. */
async function fillBoth(user: User, scope: HTMLElement, field: string, id: string, en: string) {
  await user.type(within(scope).getByRole('textbox', { name: `${field} (Bahasa Indonesia)` }), id);
  const tabs = within(scope).getByRole('tablist', { name: `Language of ${field}` });
  await user.click(within(tabs).getByRole('tab', { name: 'English' }));
  await user.type(within(scope).getByRole('textbox', { name: `${field} (English)` }), en);
}

async function renderEditor() {
  const user = userEvent.setup();
  renderWithProviders(<ContentEditor />);
  await screen.findByRole('textbox', { name: 'Headline (Bahasa Indonesia)' });
  return user;
}

beforeEach(() => {
  vi.mocked(api.fetchLandingContent).mockResolvedValue({ id: LANDING_ID, en: LANDING_EN });
  vi.mocked(api.saveLandingContent).mockImplementation((body) => Promise.resolve(body));
  vi.mocked(api.fetchProductNames).mockResolvedValue([
    { id: 'p1', name: 'Kopi Gayo' },
    { id: 'p2', name: 'Kopi Toraja' },
  ]);
  vi.mocked(api.searchProducts).mockResolvedValue([
    { id: 'p2', name: 'Kopi Toraja' },
    { id: 'p3', name: 'Kopi Kintamani' },
  ]);
});

describe('ContentEditor', () => {
  it('saves both languages, with a question added to each', async () => {
    const user = await renderEditor();

    expect(screen.getByRole('textbox', { name: 'Headline (Bahasa Indonesia)' })).toHaveValue(
      'Kopi segar',
    );
    await user.click(screen.getByRole('button', { name: 'Add question' }));
    const question = screen.getByRole('group', { name: 'Question 2' });
    await fillBoth(user, question, 'Question', 'Bisa COD?', 'Cash on delivery?');
    await fillBoth(user, question, 'Answer', 'Belum.', 'Not yet.');
    await user.click(saveButton());

    expect(await screen.findByText(/Landing page saved/)).toBeInTheDocument();
    expect(vi.mocked(api.saveLandingContent).mock.calls[0]?.[0]).toEqual({
      id: { ...LANDING_ID, faq: [...LANDING_ID.faq, { question: 'Bisa COD?', answer: 'Belum.' }] },
      en: {
        ...LANDING_EN,
        faq: [...LANDING_EN.faq, { question: 'Cash on delivery?', answer: 'Not yet.' }],
      },
    });
  });

  it('moves and removes entries of a list', async () => {
    const user = await renderEditor();

    await user.click(screen.getByRole('button', { name: 'Add point' }));
    const second = screen.getByRole('group', { name: 'Point 2' });
    await fillBoth(user, second, 'Title', 'Murah', 'Cheap');
    await fillBoth(user, second, 'Text', 'Harga pabrik', 'Factory prices');
    await user.click(screen.getByRole('button', { name: 'Move Point 2 up' }));
    await user.click(screen.getByRole('button', { name: 'Remove Testimonial 1' }));
    await user.click(saveButton());

    const body = vi.mocked(api.saveLandingContent).mock.calls[0]?.[0];
    expect(body?.id.values.map((point) => point.title)).toEqual(['Murah', 'Segar']);
    expect(body?.en.testimonials).toEqual([]);
  });

  it('needs the button text in both languages and a safe link', async () => {
    const user = await renderEditor();

    await user.clear(screen.getByRole('textbox', { name: 'Button text (Bahasa Indonesia)' }));
    await user.clear(screen.getByRole('textbox', { name: 'Button link' }));
    await user.type(screen.getByRole('textbox', { name: 'Button link' }), '//evil.example');
    await user.click(saveButton());

    expect(screen.getByText('This field is required.')).toBeInTheDocument();
    expect(
      screen.getByText('Use a path on this site, like /products, or a full https:// link.'),
    ).toBeInTheDocument();
    expect(api.saveLandingContent).not.toHaveBeenCalled();
  });

  it('features products found by search, in order', async () => {
    const user = await renderEditor();

    expect(await screen.findByRole('group', { name: 'Kopi Toraja' })).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox', { name: /Search products/ }), 'kopi');
    const results = await screen.findByRole('list', { name: 'Search results' });
    expect(within(results).queryByText('Kopi Toraja')).not.toBeInTheDocument();
    await user.click(within(results).getByRole('button', { name: 'Feature Kopi Kintamani' }));
    await user.click(screen.getByRole('button', { name: 'Remove Kopi Gayo' }));
    await user.click(saveButton());

    expect(vi.mocked(api.saveLandingContent).mock.calls[0]?.[0].id.featuredProductIds).toEqual([
      'p2',
      'p3',
    ]);
    expect(api.searchProducts).toHaveBeenCalledWith('kopi');
  });

  it('uploads a hero image, and can take it away', async () => {
    vi.mocked(api.uploadContentImage).mockResolvedValue({
      kind: 'image',
      id: 'img-2',
      url: 'https://images.example.com/uploads/new',
    });
    const user = await renderEditor();

    const file = new File(['x'], 'hero.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Upload image', { selector: 'input' }), {
      target: { files: [file] },
    });
    expect(await screen.findByRole('button', { name: 'Replace image' })).toBeEnabled();
    expect(api.uploadContentImage).toHaveBeenCalledWith(file);
    await user.click(saveButton());
    expect(vi.mocked(api.saveLandingContent).mock.calls[0]?.[0].en.hero.image).toEqual({
      url: 'https://images.example.com/uploads/new',
      alt: 'Coffee beans',
    });

    await user.click(screen.getByRole('button', { name: 'Remove image' }));
    await user.click(saveButton());
    expect(vi.mocked(api.saveLandingContent).mock.calls[1]?.[0].id.hero.image).toBeNull();
  });

  it('refuses an image over the size limit before uploading it', async () => {
    await renderEditor();

    const file = new File(['x'], 'big.png', { type: 'image/png' });
    Object.defineProperty(file, 'size', { value: 11 * 1024 * 1024 });
    fireEvent.change(screen.getByLabelText('Upload image', { selector: 'input' }), {
      target: { files: [file] },
    });

    expect(screen.getByText('The image is over 10 MB. Choose a smaller one.')).toBeInTheDocument();
    expect(api.uploadContentImage).not.toHaveBeenCalled();
  });

  it('offers to retry when the content does not load', async () => {
    vi.mocked(api.fetchLandingContent).mockRejectedValue(new Error('offline'));
    renderWithProviders(<ContentEditor />);

    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
