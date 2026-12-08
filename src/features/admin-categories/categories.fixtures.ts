import type { AdminCategory } from './categories.api';

let nextId = 0;

/** A category as the admin API returns it; ids are valid UUIDs, unique per call. */
export function buildCategory(overrides: Partial<AdminCategory> = {}): AdminCategory {
  nextId += 1;
  return {
    id: `00000000-0000-4000-8000-${String(nextId).padStart(12, '0')}`,
    parentId: null,
    name: { id: `Kategori ${nextId}`, en: `Category ${nextId}` },
    slug: { id: `kategori-${nextId}`, en: `category-${nextId}` },
    sort: nextId,
    productCount: 0,
    childCount: 0,
    createdAt: '2026-12-01T03:00:00.000Z',
    updatedAt: '2026-12-01T03:00:00.000Z',
    ...overrides,
  };
}
