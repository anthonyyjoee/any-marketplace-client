'use client';

import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

type Gallery = { current: number; show: (index: number) => void };

/* Which image the product page's gallery shows, so choosing a value can switch to its image. */
const GalleryContext = createContext<Gallery | null>(null);

export function GalleryProvider({ children }: { children: ReactNode }) {
  const [current, show] = useState(0);
  return <GalleryContext value={{ current, show }}>{children}</GalleryContext>;
}

/** The page's shared gallery state; a gallery outside a provider keeps its own. */
export function useGallery(): Gallery {
  const shared = useContext(GalleryContext);
  const [current, show] = useState(0);
  return shared ?? { current, show };
}

/** Shows an image in the page's gallery; does nothing outside a provider. */
export function useShowImage(): (index: number) => void {
  return useContext(GalleryContext)?.show ?? noop;
}

function noop() {}
