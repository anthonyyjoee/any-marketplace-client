import type { Profile } from '@/features/checkout';
import type { Locale } from '@/i18n/routing';
import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';

import { LIBRARY_PAGE_SIZE, ORDERS_PAGE_SIZE } from './account.constants';
import type {
  AccountExport,
  Address,
  CreateAddressRequest,
  CustomerOrder,
  CustomerOrderListItem,
  LibraryItem,
  PageMeta,
  UpdateAddressRequest,
  UpdateProfileRequest,
} from './account.types';

/** A page of the signed-in customer's orders, newest first. */
export async function fetchMyOrders(
  locale: Locale,
  page: number,
): Promise<{ data: CustomerOrderListItem[]; meta: PageMeta }> {
  return unwrap(
    browserApi.GET('/api/v1/me/orders', {
      params: { query: { locale, page, pageSize: ORDERS_PAGE_SIZE } },
    }),
  );
}

export async function fetchMyOrder(locale: Locale, number: string): Promise<CustomerOrder> {
  const { data } = await unwrap(
    browserApi.GET('/api/v1/me/orders/{number}', {
      params: { path: { number }, query: { locale } },
    }),
  );
  return data;
}

/** The order's PDF invoice; the request needs the customer's token, so it can't be a plain link. */
export async function fetchInvoice(number: string): Promise<Blob> {
  return unwrap<Blob>(
    browserApi.GET('/api/v1/me/orders/{number}/invoice', {
      params: { path: { number } },
      parseAs: 'blob',
    }),
  );
}

/** The saved addresses, the default first. */
export async function fetchAddresses(): Promise<Address[]> {
  const { data } = await unwrap(browserApi.GET('/api/v1/me/addresses'));
  return data;
}

export async function createAddress(body: CreateAddressRequest): Promise<Address> {
  const { data } = await unwrap(browserApi.POST('/api/v1/me/addresses', { body }));
  return data;
}

export async function updateAddress(id: string, body: UpdateAddressRequest): Promise<Address> {
  const { data } = await unwrap(
    browserApi.PATCH('/api/v1/me/addresses/{id}', { params: { path: { id } }, body }),
  );
  return data;
}

export async function deleteAddress(id: string): Promise<void> {
  await unwrap(browserApi.DELETE('/api/v1/me/addresses/{id}', { params: { path: { id } } }));
}

/** The digital items the customer bought, with their download links and license keys. */
export async function fetchLibrary(
  locale: Locale,
  page: number,
): Promise<{ data: LibraryItem[]; meta: PageMeta }> {
  return unwrap(
    browserApi.GET('/api/v1/me/library', {
      params: { query: { locale, page, pageSize: LIBRARY_PAGE_SIZE } },
    }),
  );
}

/** Changes the customer's name, phone or the language of their emails and invoices. */
export async function updateProfile(body: UpdateProfileRequest): Promise<Profile> {
  const { data } = await unwrap(browserApi.PATCH('/api/v1/me', { body }));
  return data;
}

/** A guest's order, by its number and the email it was placed with; 404 when they don't match. */
export async function lookupOrder(
  locale: Locale,
  body: { number: string; email: string },
): Promise<CustomerOrder> {
  const { data } = await unwrap(
    browserApi.POST('/api/v1/orders/lookup', { params: { query: { locale } }, body }),
  );
  return data;
}

/** Everything the store holds about the customer (UU PDP): profile, consent, addresses, orders. */
export async function fetchAccountExport(): Promise<AccountExport> {
  const { data } = await unwrap(browserApi.GET('/api/v1/me/export'));
  return data;
}

/** Deletes the account (UU PDP): sign-in, profile, addresses and cart. Orders stay, unlinked. */
export async function deleteAccount(): Promise<void> {
  await unwrap(browserApi.DELETE('/api/v1/me'));
}
