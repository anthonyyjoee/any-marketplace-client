import type { components } from '@/types/api';

export type CustomerOrder = components['schemas']['CustomerOrder'];
export type CustomerOrderListItem = components['schemas']['CustomerOrderListItem'];
export type OrderStatus = CustomerOrder['status'];
export type PageMeta = components['schemas']['PageMeta'];
export type Address = components['schemas']['Address'];
export type CreateAddressRequest = components['schemas']['CreateAddressRequest'];
export type UpdateAddressRequest = components['schemas']['UpdateAddressRequest'];
export type LibraryItem = components['schemas']['LibraryItem'];
