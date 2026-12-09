import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RootDocument } from './RootDocument';

vi.mock('@/theme/fonts', () => ({ fontVariables: 'font-heading font-body' }));

/** Puts the server's HTML in the document, as the browser would, then lets `extend` change it. */
function loadServerHtml(page: React.ReactElement, extend: () => void) {
  const html = new DOMParser().parseFromString(renderToString(page), 'text/html');
  for (const { name, value } of html.documentElement.attributes) {
    document.documentElement.setAttribute(name, value);
  }
  document.head.innerHTML = html.head.innerHTML;
  document.body.replaceWith(document.importNode(html.body, true));
  extend();
}

async function hydrate(page: React.ReactElement) {
  const errors: unknown[] = [];
  const consoleError = vi
    .spyOn(console, 'error')
    .mockImplementation((...args) => errors.push(args));
  const root = await act(() =>
    hydrateRoot(document, page, { onRecoverableError: (error) => errors.push(error) }),
  );
  consoleError.mockRestore();
  return { errors, unmount: () => act(() => root.unmount()) };
}

afterEach(() => {
  for (const name of document.documentElement.getAttributeNames()) {
    document.documentElement.removeAttribute(name);
  }
});

describe('RootDocument', () => {
  it('hydrates when an extension has added attributes to html and body', async () => {
    const page = (
      <RootDocument lang="id">
        <p>Halo</p>
      </RootDocument>
    );
    loadServerHtml(page, () => {
      document.documentElement.setAttribute('data-js-focus-visible', '');
      document.body.setAttribute('data-gr-ext-installed', '');
    });

    const { errors, unmount } = await hydrate(page);

    expect(errors).toEqual([]);
    expect(document.documentElement).toHaveAttribute('lang', 'id');
    expect(document.body).toHaveTextContent('Halo');
    unmount();
  });
});
