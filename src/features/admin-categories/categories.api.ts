import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components } from '@/types/api';

export type AdminCategory = components['schemas']['AdminCategory'];
type Localized = components['schemas']['Localized'];

/** What the create and edit forms send. */
export type CategoryInput = { name: Localized; slug: Localized; parentId: string | null };

const PATH = '/api/v1/admin/categories';
const ID_PATH = '/api/v1/admin/categories/{id}';

export async function fetchCategories(): Promise<AdminCategory[]> {
  const { data } = await unwrap(browserApi.GET(PATH));
  return data;
}

export async function createCategory(input: CategoryInput): Promise<AdminCategory> {
  const { data } = await unwrap(browserApi.POST(PATH, { body: input }));
  return data;
}

export async function updateCategory(id: string, input: CategoryInput): Promise<AdminCategory> {
  const { data } = await unwrap(
    browserApi.PATCH(ID_PATH, { params: { path: { id } }, body: input }),
  );
  return data;
}

export async function deleteCategory(id: string): Promise<void> {
  await unwrap(browserApi.DELETE(ID_PATH, { params: { path: { id } } }));
}

/** Saves the order of every category under `parentId`; returns all categories. */
export async function reorderCategories(
  parentId: string | null,
  ids: string[],
): Promise<AdminCategory[]> {
  const { data } = await unwrap(browserApi.PUT(`${PATH}/order`, { body: { parentId, ids } }));
  return data;
}
